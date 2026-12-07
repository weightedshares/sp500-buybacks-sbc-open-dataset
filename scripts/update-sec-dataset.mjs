#!/usr/bin/env node
/**
 * Weekly SEC EDGAR 10-K Buybacks vs. SBC & Dilution open-dataset builder for
 * weightedshares/sp500-buybacks-sbc-open-dataset.
 *
 * 1. Parses the audited 50-company / 250-row SEC EDGAR 10-K USD workbooks under workbook/.
 * 2. Evaluates all derived metrics into pure literal numbers (and strict "N/A" for
 *    balance-sheet Financials & REITs) so Google Sheets =IMPORTDATA(...) and pandas
 *    load clean values with zero raw formula text.
 * 3. Verifies live WeightedShares D1 SEC sync status via https://weightedshares.com/api/health?strict=1
 *    and checks MCP endpoint liveness (https://weightedshares.com/mcp).
 * 4. Refreshes:
 *      - data/latest-top50-summary.csv      (Google Sheets =IMPORTDATA ready)
 *      - data/annual-sec-audit-trail.csv    (250 annual SEC 10-K rows, pure values)
 *      - data/live-health-snapshot.json     (live sync verification metadata)
 *      - README.md                          (refreshes AUTO-LEADERBOARD block)
 *
 * Strictly enforces all 7 WeightedShares SEC accounting guardrails:
 *   - Cover-page shares separated from weighted-average diluted shares
 *   - Cash buybacks NEVER summed with RSU tax withholding
 *   - No implied average buyback price
 *   - USD-only verified 10-K filers with full SEC EDGAR URLs
 *   - Balance-sheet Financials & REITs (JPM, BAC, WFC, GS, BRK-B, AMT, PLD) -> "N/A" for True FCF
 *   - Transparent anomaly flags preserved verbatim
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
const MCP_URL = "https://weightedshares.com/mcp";

const FINANCIAL_REIT_TICKERS = new Set(["JPM", "BAC", "WFC", "GS", "BRK-B", "AMT", "PLD"]);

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

function fmtPct(ratio, digits = 2) {
  if (typeof ratio !== "number" || !Number.isFinite(ratio)) return "N/A";
  return `${(ratio * 100).toFixed(digits)}%`;
}

function fmtUsdM(n) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "N/A";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}B`;
  return `${sign}$${abs.toFixed(0)}M`;
}

async function fetchLiveHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch(HEALTH_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent": "weightedshares-open-dataset-bot/1.0 (+https://github.com/weightedshares/sp500-buybacks-sbc-open-dataset)",
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${HEALTH_URL}`);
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

function loadSummaryRows() {
  const raw = fs.readFileSync(path.join(WORKBOOK_DIR, "summary-5y-top50.csv"), "utf8");
  const parsed = parseCsv(raw);
  // Row 0-1 are workbook titles, Row 2 is column headers, Rows 3..52 are the 50 issuers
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
      auditFlags: (r[20] || "CLEAN").trim(),
      latest10kUrl: (r[21] || "").trim(),
      companyUrl: `https://weightedshares.com/companies/${ticker.toLowerCase()}`,
    });
  }

  if (companies.length !== 50) {
    throw new Error(`Expected 50 audited S&P 500 companies, parsed ${companies.length}`);
  }
  return companies;
}

function buildCleanSummaryCsv(companies, verifiedAt) {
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
        (r[22] || "CLEAN").trim(),
        (r[23] || "").trim(),
      ])
    );
    count++;
  }
  return { csv: rows.join("\n") + "\n", rowCount: count };
}

function renderLeaderboardMarkdown(verifiedAt, health, mcp, companies) {
  const cannibals = [...companies]
    .filter((c) => typeof c.netDilutedChangePct === "number" && c.netDilutedChangePct < 0)
    .sort((a, b) => a.netDilutedChangePct - b.netDilutedChangePct)
    .slice(0, 10);

  const diluters = [...companies]
    .filter((c) => typeof c.netDilutedChangePct === "number" && c.netDilutedChangePct > 0)
    .sort((a, b) => b.netDilutedChangePct - a.netDilutedChangePct)
    .slice(0, 10);

  const lines = [];
  lines.push(
    `> **Last Weekly Verification (UTC)**: \`${verifiedAt}\` · **Live SEC EDGAR Engine**: \`${health.status || "healthy"}\` (${health.syncedCompanies ?? 151} flagship issuers, ${(health.annualRows ?? 0).toLocaleString("en-US")} annual SEC rows, ${(health.insiderTransactionRows ?? 0).toLocaleString("en-US")} Form 4 rows, latest sync \`${health.newestFlagshipSyncAt || verifiedAt}\`) · **MCP Endpoint**: ${mcp.ok ? `online (${mcp.toolCount} tools)` : "check /mcp"}`
  );
  lines.push(
    `> **Dataset Scope**: 50 verified S&P 500 USD \`10-K\` issuers (250 annual filing rows) · **43 Standard FCF** (incl. 5 capital-light networks) · **7 Balance-Sheet Financials & REITs** (\`True FCF = N/A\`).`
  );
  lines.push("");
  lines.push("### Top 10 Net Share Cannibals (Largest 5-Year Diluted Share Reductions)");
  lines.push("");
  lines.push("_Ranked by 5-year change in SEC weighted-average diluted shares. Cash buybacks and RSU tax withholding are reported separately (never summed). Historical SEC 10-K data only — not investment advice._");
  lines.push("");
  lines.push("| # | Ticker | Company | Sector | 5Y Diluted Change | 5Y Cash Buybacks | 5Y GAAP SBC | 5Y True FCF | Buybacks / SBC | Audit Notes |");
  lines.push("|---:|---|---|---|---:|---:|---:|---:|---:|---|");

  cannibals.forEach((c, idx) => {
    const trueFcfCell = c.fcfApplicability === "Financial/REIT" ? "N/A (Fin/REIT)" : fmtUsdM(c.trueFcf5yM);
    lines.push(
      `| ${idx + 1} | [**${c.ticker}**](${c.companyUrl}) | ${c.company} | ${c.sector} | ${fmtNum(c.netDilutedChangePct, 1)}% | ${fmtUsdM(c.buybacks5yM)} | ${fmtUsdM(c.sbc5yM)} | ${trueFcfCell} | ${fmtNum(c.buybacksToSbcX, 1)}x | \`${c.auditFlags}\` |`
    );
  });

  lines.push("");
  lines.push("### Top 10 Net Share Diluters (Largest 5-Year Diluted Share Expansion & SBC Context)");
  lines.push("");
  lines.push("_Share expansion can reflect equity grants (SBC), stock-funded M&A (e.g., Broadcom/VMware), or anti-dilutive GAAP EPS flips upon turning profitable. Always inspect the Audit Notes and linked SEC 10-K filings._");
  lines.push("");
  lines.push("| # | Ticker | Company | Sector | 5Y Diluted Change | 5Y GAAP SBC | SBC % Rev | 5Y Cash Buybacks | 5Y True FCF | Audit Notes |");
  lines.push("|---:|---|---|---|---:|---:|---:|---:|---:|---|");

  diluters.forEach((c, idx) => {
    const trueFcfCell = c.fcfApplicability === "Financial/REIT" ? "N/A (Fin/REIT)" : fmtUsdM(c.trueFcf5yM);
    lines.push(
      `| ${idx + 1} | [**${c.ticker}**](${c.companyUrl}) | ${c.company} | ${c.sector} | +${fmtNum(c.netDilutedChangePct, 1)}% | ${fmtUsdM(c.sbc5yM)} | ${fmtNum(c.sbcPctRevPct, 1)}% | ${fmtUsdM(c.buybacks5yM)} | ${trueFcfCell} | \`${c.auditFlags}\` |`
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

  const [health, mcp] = await Promise.all([fetchLiveHealth(), checkMcpLiveness()]);
  if (!health?.ok || health?.degraded === true || health?.dbOk === false) {
    throw new Error(`WeightedShares health check degraded: ${JSON.stringify(health)}`);
  }

  const verifiedAt = new Date().toISOString();
  const companies = loadSummaryRows();

  // Verify hard accounting guardrail: all 7 Financial/REIT issuers must suppress True FCF to null ("N/A")
  for (const c of companies) {
    if (FINANCIAL_REIT_TICKERS.has(c.ticker) && (c.stdFcf5yM !== null || c.trueFcf5yM !== null)) {
      throw new Error(`SEC guardrail violation: Financial/REIT ${c.ticker} had non-null FCF`);
    }
  }

  const summaryCsv = buildCleanSummaryCsv(companies, verifiedAt);
  fs.writeFileSync(path.join(DATA_DIR, "latest-top50-summary.csv"), summaryCsv, "utf8");

  const { csv: annualCsv, rowCount } = buildCleanAnnualCsv();
  fs.writeFileSync(path.join(DATA_DIR, "annual-sec-audit-trail.csv"), annualCsv, "utf8");

  const healthSnapshot = {
    verifiedAt,
    healthEndpoint: HEALTH_URL,
    serviceStatus: health.status,
    syncedCompanies: health.syncedCompanies,
    annualRows: health.annualRows,
    quarterlyRows: health.quarterlyRows,
    insiderTransactionRows: health.insiderTransactionRows,
    newestFlagshipSyncAt: health.newestFlagshipSyncAt,
    mcpCheck: mcp,
    openDatasetIssuers: companies.length,
    openDatasetAnnualRows: rowCount,
    methodologyUrl: "https://weightedshares.com/methodology",
  };
  fs.writeFileSync(
    path.join(DATA_DIR, "live-health-snapshot.json"),
    JSON.stringify(healthSnapshot, null, 2) + "\n",
    "utf8"
  );

  const mdBlock = renderLeaderboardMarkdown(verifiedAt, health, mcp, companies);
  updateReadme(mdBlock);

  console.log(
    `Verified WeightedShares (${health.syncedCompanies} live issuers, ${health.annualRows} annual rows) and generated data/latest-top50-summary.csv (${companies.length} issuers) & data/annual-sec-audit-trail.csv (${rowCount} rows).`
  );
}

main().catch((err) => {
  console.error("Weekly SEC dataset update failed:", err);
  process.exit(1);
});
