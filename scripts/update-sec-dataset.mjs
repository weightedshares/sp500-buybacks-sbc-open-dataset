#!/usr/bin/env node
/**
 * Weekly SEC EDGAR 10-K Buybacks vs. SBC & Dilution open-dataset builder for
 * weightedshares/sp500-buybacks-sbc-open-dataset.
 *
 * 1. Fetches live 151-flagship audited SEC EDGAR snapshot from https://weightedshares.com/api/companies
 *    plus live sync status from https://weightedshares.com/api/health?strict=1 and MCP liveness (/mcp).
 * 2. Generates:
 *      - data/sp500-151-flagship-summary.csv  (all 151 live flagship issuers, aligned 1:1 with weightedshares.com)
 *      - data/latest-top50-summary.csv        (audited 50-issuer 5Y workbook summary with M&A flags enforced)
 *      - data/annual-sec-audit-trail.csv      (250 audited annual SEC 10-K rows, pure values)
 *      - data/live-health-snapshot.json       (weekly verification log)
 *      - README.md                            (refreshes AUTO-LEADERBOARD block from live 151 flagship feed)
 *
 * Strictly enforces all 7 WeightedShares SEC accounting guardrails:
 *   - Cover-page shares separated from weighted-average diluted shares
 *   - Cash buybacks NEVER summed with RSU tax withholding
 *   - No implied average buyback price
 *   - USD-only verified 10-K filers with full SEC EDGAR URLs
 *   - Balance-sheet Financials & REITs -> "N/A" for Standard/True FCF (capital-light networks V/MA/SPGI/ICE/MCO retained)
 *   - Transparent M&A / ATM / split / anti-dilutive attribution flags (never mark AMD/SPGI/AVGO/CRM/MSTR as CLEAN)
 *   - Factual historical SEC data only (not investment advice or ratings)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORKBOOK_DIR = path.join(ROOT, "workbook");
const DATA_DIR = path.join(ROOT, "data");
const README_PATH = path.join(ROOT, "README.md");

const HEALTH_URL = "https://weightedshares.com/api/health?strict=1";
const COMPANIES_URL = "https://weightedshares.com/api/companies";
const MCP_URL = "https://weightedshares.com/mcp";

const FINANCIAL_REIT_TICKERS = new Set(["JPM", "BAC", "WFC", "GS", "BRK-B", "AMT", "PLD"]);

// Verified SEC 10-K corporate-action / all-stock M&A attribution flags so neither CSV nor README
// ever misattributes all-stock M&A or ATM capital raises solely to employee SBC.
const KNOWN_CORP_ACTION_FLAGS = {
  AMD: "ma_all_stock_acquisition (Xilinx ~429M shares, Feb 2022; ZT Systems ~9M)",
  SPGI: "ma_all_stock_acquisition (IHS Markit merger, Feb 2022)",
  AVGO: "ma_all_stock_acquisition (VMware stock issuance, Nov 2023)",
  CRM: "ma_all_stock_acquisition (Slack stock component, Jul 2021)",
  CVX: "ma_all_stock_acquisition (PDC Energy & Hess)",
  XOM: "ma_all_stock_acquisition (Pioneer Natural Resources, May 2024)",
  COP: "ma_all_stock_acquisition (Concho & Marathon Oil)",
  MSTR: "atm_equity_and_convertibles (Bitcoin treasury capital raises)",
  U: "ma_all_stock_acquisition (ironSource merger, Nov 2022)",
  OKTA: "ma_all_stock_acquisition (Auth0 stock acquisition, May 2021)",
  BA: "equity_capital_raise (Oct 2024 common & mandatory convertible offering)",
  SNPS: "ma_all_stock_acquisition (Ansys acquisition stock component)",
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function csvEscape(val) {
  if (val === null || val === undefined) return "";
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsvRow(cols) {
  return cols.map(csvEscape).join(",");
}

function toNum(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!s || s === "N/A" || s.startsWith("=")) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function fmtNum(n, digits = 2) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "N/A";
  return n.toFixed(digits);
}

function fmtUsdM(n) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "N/A";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}B`;
  return `${sign}$${abs.toFixed(0)}M`;
}

function usdToM(usd) {
  if (typeof usd !== "number" || !Number.isFinite(usd)) return null;
  return Math.round((usd / 1e6) * 100) / 100;
}

function sharesToM(sh) {
  if (typeof sh !== "number" || !Number.isFinite(sh)) return null;
  return Math.round((sh / 1e6) * 100) / 100;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "WeightedSharesOpenDataset/1.1 (+https://github.com/weightedshares/sp500-buybacks-sbc-open-dataset)",
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function checkMcpLiveness() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(MCP_URL, {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    if (!res.ok) return { ok: false, status: res.status, toolCount: 0 };
    const data = await res.json();
    const tools = data?.result?.tools || [];
    return { ok: Array.isArray(tools) && tools.length > 0, status: res.status, toolCount: tools.length };
  } catch (err) {
    return { ok: false, status: 0, toolCount: 0, error: String(err.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

function buildFlagshipAttribution(c) {
  const flags = [];
  if (KNOWN_CORP_ACTION_FLAGS[c.ticker]) {
    flags.push(KNOWN_CORP_ACTION_FLAGS[c.ticker]);
  } else if (Array.isArray(c.corporateActionNotes) && c.corporateActionNotes.length > 0) {
    for (const n of c.corporateActionNotes) {
      if (n?.label) flags.push(n.label);
    }
  }
  if (c.fcfWindowUsd === null || FINANCIAL_REIT_TICKERS.has(c.ticker)) {
    flags.push("financial_reit_fcf_excluded");
  }
  if (c.shareClassNote?.structure) {
    flags.push(`multi_class (${c.shareClassNote.structure})`);
  }
  if (Array.isArray(c.antiDilutiveFlipYears) && c.antiDilutiveFlipYears.length > 0) {
    flags.push("antidilutive_eps_flip");
  }
  if (c.ticker === "MSFT") {
    flags.push("rsu_tax_folded_in_repurchases");
  }
  if (typeof c.windowYears === "number" && c.windowYears < 4) {
    flags.push(`short_public_window (${c.windowYears}y)`);
  }
  return flags.length > 0 ? flags.join("; ") : "CLEAN";
}

function buildFlagship151Csv(companies, verifiedAt) {
  const header = [
    "verified_utc",
    "ticker",
    "company",
    "sector",
    "category",
    "cik",
    "fcf_applicability",
    "window_span",
    "window_years",
    "latest_fiscal_year",
    "latest_diluted_shares_m",
    "latest_cover_shares_m",
    "net_diluted_share_change_pct",
    "revenue_window_musd",
    "gaap_sbc_window_musd",
    "cash_buybacks_window_musd",
    "rsu_tax_withholding_window_musd",
    "standard_fcf_window_musd",
    "true_fcf_window_musd",
    "sbc_pct_revenue",
    "sbc_pct_standard_fcf",
    "true_fcf_margin_pct",
    "buybacks_to_sbc_x",
    "attribution_and_audit_flags",
    "latest_10k_edgar_url",
    "company_page_url",
  ];

  const rows = [toCsvRow(header)];
  const normalized = [];

  for (const c of companies) {
    const isFinReit = c.fcfWindowUsd === null || FINANCIAL_REIT_TICKERS.has(c.ticker);
    const windowSpan =
      c.windowStartYear && c.windowEndYear ? `FY${c.windowStartYear}-FY${c.windowEndYear}` : `FY${c.latestFiscalYear || ""}`;
    const revM = usdToM(c.revenueWindowUsd);
    const sbcM = usdToM(c.sbcWindowUsd);
    const buybacksM = usdToM(c.buybacksWindowUsd);
    const rsuTaxM = usdToM(c.rsuTaxWithholdingWindowUsd);
    const stdFcfM = isFinReit ? null : usdToM(c.fcfWindowUsd);
    const trueFcfM = isFinReit ? null : usdToM(c.trueFcfWindowUsd);
    const buybacksToSbc = buybacksM !== null && sbcM !== null && sbcM > 0 ? buybacksM / sbcM : null;
    const flags = buildFlagshipAttribution(c);
    const latest10kUrl = c.latestKnownAnnualFiling?.secUrl || "";
    const companyUrl = `https://weightedshares.com/companies/${String(c.ticker).toLowerCase()}`;

    const item = {
      ticker: c.ticker,
      company: c.name,
      sector: c.sector,
      category: c.category,
      cik: c.cik,
      fcfApplicability: isFinReit ? "Financial/REIT" : "Standard",
      windowSpan,
      windowYears: c.windowYears ?? null,
      latestFiscalYear: c.latestFiscalYear ?? null,
      latestDilutedM: sharesToM(c.latestDilutedShares),
      latestCoverM: sharesToM(c.latestCoverShares),
      netDilutedChangePct: typeof c.shareChangePct === "number" ? c.shareChangePct : null,
      revM,
      sbcM,
      buybacksM,
      rsuTaxM,
      stdFcfM,
      trueFcfM,
      sbcPctRevPct: typeof c.sbcToRevenuePct === "number" ? c.sbcToRevenuePct : null,
      sbcPctStdFcfPct: isFinReit ? null : typeof c.sbcToFcfPct === "number" ? c.sbcToFcfPct : null,
      trueFcfMarginPct: isFinReit ? null : typeof c.trueFcfMarginPct === "number" ? c.trueFcfMarginPct : null,
      buybacksToSbcX: buybacksToSbc,
      auditFlags: flags,
      latest10kUrl,
      companyUrl,
    };
    normalized.push(item);

    rows.push(
      toCsvRow([
        verifiedAt,
        item.ticker,
        item.company,
        item.sector,
        item.category,
        item.cik,
        item.fcfApplicability,
        item.windowSpan,
        item.windowYears ?? "",
        item.latestFiscalYear ?? "",
        fmtNum(item.latestDilutedM, 2),
        fmtNum(item.latestCoverM, 2),
        fmtNum(item.netDilutedChangePct, 2),
        item.revM ?? "",
        item.sbcM ?? "",
        item.buybacksM ?? "",
        item.rsuTaxM ?? "",
        isFinReit ? "N/A" : item.stdFcfM ?? "N/A",
        isFinReit ? "N/A" : item.trueFcfM ?? "N/A",
        fmtNum(item.sbcPctRevPct, 2),
        isFinReit ? "N/A" : fmtNum(item.sbcPctStdFcfPct, 2),
        isFinReit ? "N/A" : fmtNum(item.trueFcfMarginPct, 2),
        fmtNum(item.buybacksToSbcX, 2),
        item.auditFlags,
        item.latest10kUrl,
        item.companyUrl,
      ])
    );
  }

  return { csv: rows.join("\n") + "\n", normalized };
}

function loadWorkbookTop50Rows() {
  const raw = fs.readFileSync(path.join(WORKBOOK_DIR, "summary-5y-top50.csv"), "utf8");
  const parsed = parseCsv(raw);
  const headerIdx = parsed.findIndex((r) => r[0] === "Ticker" && r[1] === "Company");
  if (headerIdx === -1) throw new Error("Could not locate Ticker header row in workbook/summary-5y-top50.csv");

  const companies = [];
  for (let i = headerIdx + 1; i < parsed.length; i++) {
    const r = parsed[i];
    const ticker = (r[0] || "").trim();
    if (!ticker || ticker === "TOP 50" || ticker.startsWith("Attribution:") || ticker.startsWith("SEC Accounting")) {
      continue;
    }
    const fcfApplicability = (r[4] || "").trim();
    const isFinReit = fcfApplicability === "Financial/REIT" || FINANCIAL_REIT_TICKERS.has(ticker);
    const startDiluted = toNum(r[6]);
    const latestDiluted = toNum(r[7]);
    const latestCover = toNum(r[8]);
    const rev5y = toNum(r[10]);
    const sbc5y = toNum(r[11]);
    const buybacks5y = toNum(r[12]);
    const rsuTax5y = toNum(r[13]);
    const rawStdFcf5y = toNum(r[14]);

    const netDilutedChangeRatio =
      startDiluted !== null && latestDiluted !== null && startDiluted > 0
        ? (latestDiluted - startDiluted) / startDiluted
        : null;
    const stdFcf5y = isFinReit ? null : rawStdFcf5y;
    const trueFcf5y = !isFinReit && stdFcf5y !== null && sbc5y !== null ? stdFcf5y - sbc5y : null;
    const sbcPctRev = rev5y !== null && sbc5y !== null && rev5y > 0 ? sbc5y / rev5y : null;
    const sbcPctStdFcf = !isFinReit && stdFcf5y !== null && sbc5y !== null && stdFcf5y > 0 ? sbc5y / stdFcf5y : null;
    const trueFcfMargin = !isFinReit && trueFcf5y !== null && rev5y !== null && rev5y > 0 ? trueFcf5y / rev5y : null;
    const buybacksToSbc = buybacks5y !== null && sbc5y !== null && sbc5y > 0 ? buybacks5y / sbc5y : null;

    // Enrich audit flags so AMD (Xilinx) / SPGI (IHS Markit) / AVGO (VMware) / CRM (Slack) are NEVER labeled CLEAN
    let rawFlags = (r[20] || "CLEAN").trim();
    if (KNOWN_CORP_ACTION_FLAGS[ticker]) {
      rawFlags =
        rawFlags === "CLEAN"
          ? KNOWN_CORP_ACTION_FLAGS[ticker]
          : `${KNOWN_CORP_ACTION_FLAGS[ticker]}; ${rawFlags}`;
    }

    companies.push({
      ticker,
      company: (r[1] || "").trim(),
      sector: (r[2] || "").trim(),
      cik: (r[3] || "").trim(),
      fcfApplicability: isFinReit ? "Financial/REIT" : "Standard",
      span5y: (r[5] || "").trim(),
      startDilutedM: startDiluted,
      latestDilutedM: latestDiluted,
      latestCoverM: latestCover,
      netDilutedChangePct: netDilutedChangeRatio !== null ? netDilutedChangeRatio * 100 : null,
      rev5yM: rev5y,
      sbc5yM: sbc5y,
      buybacks5yM: buybacks5y,
      rsuTax5yM: rsuTax5y,
      stdFcf5yM: stdFcf5y,
      trueFcf5yM: trueFcf5y,
      sbcPctRevPct: sbcPctRev !== null ? sbcPctRev * 100 : null,
      sbcPctStdFcfPct: sbcPctStdFcf !== null ? sbcPctStdFcf * 100 : null,
      trueFcfMarginPct: trueFcfMargin !== null ? trueFcfMargin * 100 : null,
      buybacksToSbcX: buybacksToSbc,
      auditFlags: rawFlags,
      latest10kUrl: (r[21] || "").trim(),
      companyUrl: `https://weightedshares.com/companies/${ticker.toLowerCase()}`,
    });
  }

  if (companies.length !== 50) {
    throw new Error(`Expected 50 audited S&P 500 workbook companies, parsed ${companies.length}`);
  }
  return companies;
}

function buildTop50SummaryCsv(companies, verifiedAt) {
  const header = [
    "verified_utc",
    "ticker",
    "company",
    "gics_sector",
    "cik",
    "fcf_applicability",
    "window_5y",
    "start_diluted_shares_m",
    "latest_diluted_shares_m",
    "latest_cover_shares_m",
    "net_diluted_share_change_pct",
    "revenue_5y_musd",
    "gaap_sbc_5y_musd",
    "cash_buybacks_5y_musd",
    "rsu_tax_withholding_5y_musd",
    "standard_fcf_5y_musd",
    "true_fcf_5y_musd",
    "sbc_pct_revenue",
    "sbc_pct_standard_fcf",
    "true_fcf_margin_pct",
    "buybacks_to_sbc_x",
    "audit_flags",
    "latest_10k_edgar_url",
    "company_page_url",
  ];

  const rows = [toCsvRow(header)];
  for (const c of companies) {
    const isFin = c.fcfApplicability === "Financial/REIT";
    rows.push(
      toCsvRow([
        verifiedAt,
        c.ticker,
        c.company,
        c.sector,
        c.cik,
        c.fcfApplicability,
        c.span5y,
        fmtNum(c.startDilutedM, 2),
        fmtNum(c.latestDilutedM, 2),
        fmtNum(c.latestCoverM, 2),
        fmtNum(c.netDilutedChangePct, 2),
        c.rev5yM ?? "",
        c.sbc5yM ?? "",
        c.buybacks5yM ?? "",
        c.rsuTax5yM ?? "",
        isFin ? "N/A" : c.stdFcf5yM ?? "N/A",
        isFin ? "N/A" : c.trueFcf5yM ?? "N/A",
        fmtNum(c.sbcPctRevPct, 2),
        isFin ? "N/A" : fmtNum(c.sbcPctStdFcfPct, 2),
        isFin ? "N/A" : fmtNum(c.trueFcfMarginPct, 2),
        fmtNum(c.buybacksToSbcX, 2),
        c.auditFlags,
        c.latest10kUrl,
        c.companyUrl,
      ])
    );
  }
  return rows.join("\n") + "\n";
}

function buildCleanAnnualCsv() {
  const raw = fs.readFileSync(path.join(WORKBOOK_DIR, "annual-sec-audit-trail.csv"), "utf8");
  const parsed = parseCsv(raw);
  const headerIdx = parsed.findIndex((r) => r[0] === "Ticker" && r[5] === "Fiscal Year");
  if (headerIdx === -1) throw new Error("Could not locate header row in workbook/annual-sec-audit-trail.csv");

  const outHeader = [
    "ticker",
    "company",
    "gics_sector",
    "cik",
    "fcf_applicability",
    "fiscal_year",
    "period_end",
    "form",
    "filed_date",
    "accession_number",
    "cover_page_shares_m",
    "weighted_avg_diluted_shares_m",
    "weighted_avg_basic_shares_m",
    "revenue_musd",
    "gaap_sbc_musd",
    "cash_buybacks_musd",
    "rsu_tax_withholding_musd",
    "operating_cash_flow_musd",
    "capex_musd",
    "standard_fcf_musd",
    "true_fcf_musd",
    "sbc_pct_revenue",
    "audit_flags",
    "sec_edgar_filing_url",
  ];

  const rows = [toCsvRow(outHeader)];
  let count = 0;
  for (let i = headerIdx + 1; i < parsed.length; i++) {
    const r = parsed[i];
    const ticker = (r[0] || "").trim();
    if (!ticker || !/^[A-Z0-9.-]+$/.test(ticker)) continue;
    const isFin = (r[4] || "").trim() === "Financial/REIT" || FINANCIAL_REIT_TICKERS.has(ticker);
    const rev = toNum(r[13]);
    const sbc = toNum(r[14]);
    const ocf = toNum(r[17]);
    const capex = toNum(r[18]);
    const stdFcf = !isFin && ocf !== null && capex !== null ? ocf - capex : null;
    const trueFcf = !isFin && stdFcf !== null && sbc !== null ? stdFcf - sbc : null;
    const sbcPctRev = rev !== null && sbc !== null && rev > 0 ? (sbc / rev) * 100 : null;
    let flags = (r[22] || "CLEAN").trim();
    if (KNOWN_CORP_ACTION_FLAGS[ticker] && flags === "CLEAN") {
      flags = KNOWN_CORP_ACTION_FLAGS[ticker];
    }

    rows.push(
      toCsvRow([
        ticker,
        (r[1] || "").trim(),
        (r[2] || "").trim(),
        (r[3] || "").trim(),
        isFin ? "Financial/REIT" : "Standard",
        (r[5] || "").trim(),
        (r[6] || "").trim(),
        (r[7] || "").trim(),
        (r[8] || "").trim(),
        (r[9] || "").trim(),
        (r[10] || "").trim(),
        (r[11] || "").trim(),
        (r[12] || "").trim(),
        (r[13] || "").trim(),
        (r[14] || "").trim(),
        (r[15] || "").trim(),
        (r[16] || "").trim(),
        (r[17] || "").trim(),
        (r[18] || "").trim(),
        isFin ? "N/A" : stdFcf ?? "N/A",
        isFin ? "N/A" : trueFcf ?? "N/A",
        sbcPctRev !== null ? sbcPctRev.toFixed(2) : "N/A",
        flags,
        (r[23] || "").trim(),
      ])
    );
    count++;
  }
  return { csv: rows.join("\n") + "\n", rowCount: count };
}

function renderLeaderboardMarkdown(verifiedAt, health, mcp, flagship151) {
  const fullWindow = flagship151.filter(
    (c) => typeof c.netDilutedChangePct === "number" && (c.windowYears === null || c.windowYears >= 4)
  );

  const cannibals = [...fullWindow]
    .filter((c) => c.netDilutedChangePct < 0)
    .sort((a, b) => a.netDilutedChangePct - b.netDilutedChangePct)
    .slice(0, 10);

  const diluters = [...fullWindow]
    .filter((c) => c.netDilutedChangePct > 0)
    .sort((a, b) => b.netDilutedChangePct - a.netDilutedChangePct)
    .slice(0, 10);

  const finReitCount = flagship151.filter((c) => c.fcfApplicability === "Financial/REIT").length;

  const lines = [];
  lines.push(
    `> **Last Weekly Verification (UTC)**: \`${verifiedAt}\` · **Live SEC EDGAR Engine**: \`${health.status || "healthy"}\` (**${flagship151.length} flagship U.S. issuers synced live**, ${(health.annualRows ?? 0).toLocaleString("en-US")} annual SEC rows, ${(health.insiderTransactionRows ?? 0).toLocaleString("en-US")} Form 4 rows, latest sync \`${health.newestFlagshipSyncAt || verifiedAt}\`) · **MCP Endpoint**: ${mcp.ok ? `online (${mcp.toolCount} tools)` : "check /mcp"}`
  );
  lines.push(
    `> **Window & Attribution Alignment**: Leaderboards below are generated directly from WeightedShares' live **${flagship151.length}-issuer** SEC EDGAR feed (\`data/sp500-151-flagship-summary.csv\`, ${flagship151.length - finReitCount} Standard FCF / ${finReitCount} Financial-REIT \`N/A\`) so every percentage, fiscal window (\`FY2020–FY2025\` or \`FY2021–FY2026\`), and all-stock M&A note matches \`weightedshares.com/companies/<ticker>\` 1:1. Issuers with <4 full public fiscal years (e.g., \`RDDT\`) are included in the CSV and excluded from 5-year rankings below.`
  );
  lines.push("");
  lines.push("### Top 10 Net Share Cannibals (151 Flagship Universe — Largest 5-Year Diluted Share Reductions)");
  lines.push("");
  lines.push("_Cash buybacks and RSU tax withholding are reported separately (never summed). Historical SEC 10-K data only — not investment advice._");
  lines.push("");
  lines.push("| # | Ticker | Company | Sector | Window | Diluted Change | Cash Buybacks | GAAP SBC | True FCF | Buybacks / SBC | Attribution & Audit Notes |");
  lines.push("|---:|---|---|---|---|---:|---:|---:|---:|---:|---|");

  cannibals.forEach((c, idx) => {
    const trueFcfCell = c.fcfApplicability === "Financial/REIT" ? "N/A (Fin/REIT)" : fmtUsdM(c.trueFcfM);
    lines.push(
      `| ${idx + 1} | [**${c.ticker}**](${c.companyUrl}) | ${c.company} | ${c.sector} | \`${c.windowSpan}\` | ${fmtNum(c.netDilutedChangePct, 1)}% | ${fmtUsdM(c.buybacksM)} | ${fmtUsdM(c.sbcM)} | ${trueFcfCell} | ${fmtNum(c.buybacksToSbcX, 1)}x | \`${c.auditFlags}\` |`
    );
  });

  lines.push("");
  lines.push("### Top 10 Net Share Diluters (151 Flagship Universe — 4–5 Year Window, with M&A & Capital-Raise Attribution)");
  lines.push("");
  lines.push("_Share expansion can reflect employee SBC, all-stock M&A (e.g., AMD/Xilinx, SPGI/IHS Markit, AVGO/VMware, Unity/ironSource, Okta/Auth0), ATM/equity offerings (e.g., MSTR, BA), or anti-dilutive GAAP EPS flips. Always read the Attribution column alongside linked SEC 10-K filings._");
  lines.push("");
  lines.push("| # | Ticker | Company | Sector | Window | Diluted Change | GAAP SBC | SBC % Rev | Cash Buybacks | True FCF | Attribution & Audit Notes |");
  lines.push("|---:|---|---|---|---|---:|---:|---:|---:|---:|---|");

  diluters.forEach((c, idx) => {
    const trueFcfCell = c.fcfApplicability === "Financial/REIT" ? "N/A (Fin/REIT)" : fmtUsdM(c.trueFcfM);
    lines.push(
      `| ${idx + 1} | [**${c.ticker}**](${c.companyUrl}) | ${c.company} | ${c.sector} | \`${c.windowSpan}\` | +${fmtNum(c.netDilutedChangePct, 1)}% | ${fmtUsdM(c.sbcM)} | ${fmtNum(c.sbcPctRevPct, 1)}% | ${fmtUsdM(c.buybacksM)} | ${trueFcfCell} | \`${c.auditFlags}\` |`
    );
  });

  return lines.join("\n");
}

function updateReadme(block) {
  const startTag = "<!-- AUTO-LEADERBOARD:START -->";
  const endTag = "<!-- AUTO-LEADERBOARD:END -->";
  const current = fs.readFileSync(README_PATH, "utf8");
  const startIdx = current.indexOf(startTag);
  const endIdx = current.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error("README.md is missing AUTO-LEADERBOARD markers");
  }
  const updated =
    current.slice(0, startIdx + startTag.length) + "\n" + block + "\n" + current.slice(endIdx);
  fs.writeFileSync(README_PATH, updated, "utf8");
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const [health, companiesRes, mcp] = await Promise.all([
    fetchJson(HEALTH_URL),
    fetchJson(COMPANIES_URL),
    checkMcpLiveness(),
  ]);
  if (!health?.ok || health?.degraded === true || health?.dbOk === false) {
    throw new Error(`WeightedShares health check degraded: ${JSON.stringify(health)}`);
  }
  const liveCompanies = companiesRes?.companies || [];
  if (liveCompanies.length < 100) {
    throw new Error(`Expected >=100 live flagship issuers from ${COMPANIES_URL}, got ${liveCompanies.length}`);
  }

  const verifiedAt = new Date().toISOString();

  // 1. Live 151-flagship summary CSV (1:1 aligned with weightedshares.com)
  const { csv: flagship151Csv, normalized: flagship151 } = buildFlagship151Csv(liveCompanies, verifiedAt);
  fs.writeFileSync(path.join(DATA_DIR, "sp500-151-flagship-summary.csv"), flagship151Csv, "utf8");

  // 2. Audited 50-issuer workbook companion CSVs (with M&A attribution flags enforced)
  const top50 = loadWorkbookTop50Rows();
  for (const c of top50) {
    if (FINANCIAL_REIT_TICKERS.has(c.ticker) && (c.stdFcf5yM !== null || c.trueFcf5yM !== null)) {
      throw new Error(`SEC guardrail violation: Financial/REIT ${c.ticker} had non-null FCF`);
    }
  }
  fs.writeFileSync(path.join(DATA_DIR, "latest-top50-summary.csv"), buildTop50SummaryCsv(top50, verifiedAt), "utf8");

  const { csv: annualCsv, rowCount } = buildCleanAnnualCsv();
  fs.writeFileSync(path.join(DATA_DIR, "annual-sec-audit-trail.csv"), annualCsv, "utf8");

  const healthSnapshot = {
    verifiedAt,
    healthEndpoint: HEALTH_URL,
    companiesEndpoint: COMPANIES_URL,
    serviceStatus: health.status,
    syncedCompanies: health.syncedCompanies,
    liveFlagshipExported: flagship151.length,
    annualRows: health.annualRows,
    quarterlyRows: health.quarterlyRows,
    insiderTransactionRows: health.insiderTransactionRows,
    newestFlagshipSyncAt: health.newestFlagshipSyncAt,
    mcpCheck: mcp,
    workbookTop50Issuers: top50.length,
    workbookAnnualRows: rowCount,
    methodologyUrl: "https://weightedshares.com/methodology",
  };
  fs.writeFileSync(
    path.join(DATA_DIR, "live-health-snapshot.json"),
    JSON.stringify(healthSnapshot, null, 2) + "\n",
    "utf8"
  );

  const mdBlock = renderLeaderboardMarkdown(verifiedAt, health, mcp, flagship151);
  updateReadme(mdBlock);

  console.log(
    `Verified WeightedShares (${flagship151.length} live flagship issuers) -> data/sp500-151-flagship-summary.csv (${flagship151.length} rows), data/latest-top50-summary.csv (50 rows), data/annual-sec-audit-trail.csv (${rowCount} rows).`
  );
}

main().catch((err) => {
  console.error("Weekly SEC dataset update failed:", err);
  process.exit(1);
});
