# S&P 500 Buybacks vs. SBC & Dilution Open Dataset (SEC 10-K)

[![Weekly SEC Sync](https://github.com/weightedshares/sp500-buybacks-sbc-open-dataset/actions/workflows/weekly-sec-sync.yml/badge.svg)](https://github.com/weightedshares/sp500-buybacks-sbc-open-dataset/actions/workflows/weekly-sec-sync.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Source: SEC EDGAR 10-K XBRL](https://img.shields.io/badge/Source-SEC%20EDGAR%2010--K%20XBRL-green.svg)](https://weightedshares.com/methodology)

Open, audited 5-year **SEC EDGAR 10-K** dataset comparing **Cash Buybacks, Stock-Based Compensation (SBC), RSU Tax Withholdings, Cover-Page vs. Weighted-Average Diluted Shares, and SBC-Adjusted Free Cash Flow (`FCF - SBC`)** across 50 flagship S&P 500 USD issuers (`250` annual 10-K filing rows with full CIK & accession-number traceability), paired with live Google Sheets `=IMPORTDATA` CSV feeds, a 1,070-formula Excel/Sheets workbook, runnable Python / DuckDB SQL / MCP scripts, and a curated SEC EDGAR & capital-allocation research library.

- **Live Screener & 10,400+ SEC Company Audits**: [https://weightedshares.com](https://weightedshares.com)
- **SEC Accounting Guardrails & Methodology**: [https://weightedshares.com/methodology](https://weightedshares.com/methodology)
- **RSU Tax Withholding Calculator**: [https://weightedshares.com/calculator/rsu-tax-withholding](https://weightedshares.com/calculator/rsu-tax-withholding)

> **Factual Historical SEC Data Disclaimer**: Every figure in this repository traces directly to public SEC EDGAR `10-K` XBRL filings. Cash buybacks and non-cash GAAP SBC are presented side by side alongside actual diluted share-count movement — buyback dollars do not directly cause exact share-count reductions, nor does GAAP SBC equal exact share dilution. This repository contains historical accounting facts only and is **not** investment advice, a stock rating, a price target, or a buy/sell recommendation.

---

## Contents

- [Live Google Sheets & Python One-Liners](#live-google-sheets--python-one-liners-verified-weekly-mondays-0900-utc)
- [Live Audited S&P 500 Top 50 Leaderboard](#live-audited-sp-500-top-50-leaderboard)
- [The 7 SEC Accounting Guardrails Enforced](#the-7-sec-accounting-guardrails-enforced)
- [Included 1,070-Formula Multi-Tab Workbook](#included-1070-formula-multi-tab-workbook-workbook)
- [Runnable Analysis Scripts (Python, SQL, Node MCP)](#runnable-analysis-scripts-python-sql-node-mcp)
- [Public SEC EDGAR MCP Server](#public-sec-edgar-mcp-server-ai--research-agents)
- [Awesome SEC EDGAR & Capital Allocation Resources](#awesome-sec-edgar--capital-allocation-resources)
- [Contributing & License](#contributing--license)

---

## Live Google Sheets & Python One-Liners (Verified Weekly Mondays 09:00 UTC)

### 1. Google Sheets (Zero-Setup Live Refresh)
Open a blank sheet (`sheets.new`) and paste into cell `A1` for clean, pre-computed values (with strict `"N/A"` on balance-sheet Financials & REITs):

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/latest-top50-summary.csv")
```

Paste into a second tab (`A1`) to pull all **250 annual SEC 10-K audit rows** (CIK, Form, Filed Date, Accession Number, and clickable SEC EDGAR URLs):

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/annual-sec-audit-trail.csv")
```

### 2. Python (`pandas`) — 3-Line Reproduction
```python
import pandas as pd

url = "https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/latest-top50-summary.csv"
df = pd.read_csv(url, na_values=["N/A"])
print(df.sort_values("net_diluted_share_change_pct")[["ticker", "net_diluted_share_change_pct", "cash_buybacks_5y_musd", "gaap_sbc_5y_musd", "true_fcf_5y_musd"]].head(10))
```

---

## Live Audited S&P 500 Top 50 Leaderboard

<!-- AUTO-LEADERBOARD:START -->
> **Last Weekly Verification (UTC)**: `2026-12-07T07:56:25.270Z` · **Live SEC EDGAR Engine**: `healthy` (151 flagship issuers, 7,610 annual SEC rows, 21,786 Form 4 rows, latest sync `2026-12-07T02:32:56.454Z`) · **MCP Endpoint**: online (5 tools)
> **Dataset Scope**: 50 verified S&P 500 USD `10-K` issuers (250 annual filing rows) · **43 Standard FCF** (incl. 5 capital-light networks) · **7 Balance-Sheet Financials & REITs** (`True FCF = N/A`).

### Top 10 Net Share Cannibals (Largest 5-Year Diluted Share Reductions)

_Ranked by 5-year change in SEC weighted-average diluted shares. Cash buybacks and RSU tax withholding are reported separately (never summed). Historical SEC 10-K data only — not investment advice._

| # | Ticker | Company | Sector | 5Y Diluted Change | 5Y Cash Buybacks | 5Y GAAP SBC | 5Y True FCF | Buybacks / SBC | Audit Notes |
|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | [**WFC**](https://weightedshares.com/companies/wfc) | Wells Fargo | Financials | -20.8% | $69.3B | $5.9B | N/A (Fin/REIT) | 11.8x | `financial_reit_fcf_excluded` |
| 2 | [**CAT**](https://weightedshares.com/companies/cat) | Caterpillar Inc. | Industrials | -13.9% | $24.8B | $1.1B | $41.8B | 23.2x | `CLEAN` |
| 3 | [**ADBE**](https://weightedshares.com/companies/adbe) | Adobe Inc. | Information Technology | -11.2% | $35.7B | $8.0B | $30.9B | 4.5x | `CLEAN` |
| 4 | [**GS**](https://weightedshares.com/companies/gs) | Goldman Sachs | Financials | -10.7% | $34.9B | $14.6B | N/A (Fin/REIT) | 2.4x | `financial_reit_fcf_excluded` |
| 5 | [**BAC**](https://weightedshares.com/companies/bac) | Bank of America | Financials | -10.3% | $69.3B | $16.0B | N/A (Fin/REIT) | 4.3x | `financial_reit_fcf_excluded` |
| 6 | [**META**](https://weightedshares.com/companies/meta) | Meta Platforms | Communication Services | -10.0% | $148.6B | $72.3B | $130.2B | 2.1x | `multi_class_share_structure` |
| 7 | [**AAPL**](https://weightedshares.com/companies/aapl) | Apple Inc. | Information Technology | -9.8% | $439.0B | $58.2B | $496.4B | 7.5x | `CLEAN` |
| 8 | [**LIN**](https://weightedshares.com/companies/lin) | Linde plc | Materials | -9.5% | $22.8B | $700M | $27.2B | 32.6x | `CLEAN` |
| 9 | [**JNJ**](https://weightedshares.com/companies/jnj) | Johnson & Johnson | Health Care | -9.1% | $22.9B | $6.0B | $88.8B | 3.8x | `CLEAN` |
| 10 | [**MA**](https://weightedshares.com/companies/ma) | Mastercard | Financials | -8.7% | $46.4B | $2.2B | $60.7B | 21.6x | `multi_class_share_structure` |

### Top 10 Net Share Diluters (Largest 5-Year Diluted Share Expansion & SBC Context)

_Share expansion can reflect equity grants (SBC), stock-funded M&A (e.g., Broadcom/VMware), or anti-dilutive GAAP EPS flips upon turning profitable. Always inspect the Audit Notes and linked SEC 10-K filings._

| # | Ticker | Company | Sector | 5Y Diluted Change | 5Y GAAP SBC | SBC % Rev | 5Y Cash Buybacks | 5Y True FCF | Audit Notes |
|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | [**PLTR**](https://weightedshares.com/companies/pltr) | Palantir Technologies | Information Technology | +33.4% | $3.2B | 24.5% | $139M | $1.2B | `multi_class_share_structure; antidilutive_eps_flip` |
| 2 | [**AMD**](https://weightedshares.com/companies/amd) | Advanced Micro Devices | Information Technology | +33.1% | $5.9B | 4.8% | $8.6B | $10.7B | `CLEAN` |
| 3 | [**PANW**](https://weightedshares.com/companies/panw) | Palo Alto Networks | Information Technology | +29.2% | $6.2B | 15.2% | $2.7B | $8.9B | `split_or_ma_discontinuity; antidilutive_eps_flip; cover_diluted_divergence_gt_12pct` |
| 4 | [**SPGI**](https://weightedshares.com/companies/spgi) | S&P Global | Financials | +26.2% | $990M | 1.6% | $23.6B | $19.7B | `CLEAN` |
| 5 | [**PLD**](https://weightedshares.com/companies/pld) | Prologis | Real Estate | +25.1% | $973M | 2.7% | $0M | N/A (Fin/REIT) | `financial_reit_fcf_excluded; cover_diluted_divergence_gt_12pct` |
| 6 | [**AVGO**](https://weightedshares.com/companies/avgo) | Broadcom | Information Technology | +13.1% | $18.7B | 8.8% | $22.4B | $74.9B | `split_or_ma_discontinuity; cover_diluted_divergence_gt_12pct` |
| 7 | [**UBER**](https://weightedshares.com/companies/uber) | Uber | Industrials | +11.8% | $8.5B | 4.7% | $7.8B | $11.1B | `antidilutive_eps_flip` |
| 8 | [**CRWD**](https://weightedshares.com/companies/crwd) | CrowdStrike | Information Technology | +10.3% | $3.4B | 22.2% | N/A | $1.2B | `antidilutive_eps_flip` |
| 9 | [**AMZN**](https://weightedshares.com/companies/amzn) | Amazon | Consumer Discretionary | +5.2% | $97.9B | 3.4% | $6.0B | -$56.7B | `split_or_ma_discontinuity; antidilutive_eps_flip; cover_diluted_divergence_gt_12pct` |
| 10 | [**ORCL**](https://weightedshares.com/companies/orcl) | Oracle Corporation | Information Technology | +4.6% | $19.6B | 7.3% | $19.4B | -$18.4B | `CLEAN` |
<!-- AUTO-LEADERBOARD:END -->

---

## The 7 SEC Accounting Guardrails Enforced

1. **Cover-Page Shares Strictly Separate from Weighted-Average Diluted Shares**: Point-in-time cover-page shares (`dei:EntityCommonStockSharesOutstanding`) and period-average EPS denominators (`us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding`) always occupy separate columns and are never substituted for one another.
2. **Full SEC EDGAR Traceability**: Every annual row records its exact `CIK`, `Form`, `Filed Date`, `Accession Number`, and clickable `https://www.sec.gov/Archives/edgar/data/...` filing index URL.
3. **Never Sum Cash Buybacks + RSU Tax Withholding**: `cash_buybacks_5y_musd` and `rsu_tax_withholding_5y_musd` are kept strictly separate. Issuers such as `MSFT` that fold employee RSU tax settlements into common stock repurchases per their 10-K are explicitly flagged `rsu_tax_folded_in_repurchases`.
4. **Never Compute Implied Average Buyback Price**: Dividing cash-flow buybacks by trade-date share-repurchase disclosures mixes settlement-date cash flows with program-level share counts and is intentionally omitted.
5. **USD-Only & Transparent Anomaly Flags**: All 50 issuers are verified USD `10-K` filers. Split/M&A discontinuities (`NVDA`, `AVGO`, `NOW`, `NFLX`, `WMT`), anti-dilutive net-loss GAAP EPS flips (`CRWD`, `PLTR`, `PANW`, `AMZN`, `UBER`, `GE`), and multi-class share structures (`BRK-B` 1 Class A = 1,500 Class B equivalence, `GOOGL`, `META`, `V`, `MA`, `PLTR`) are flagged openly rather than hidden.
6. **Financial & REIT `N/A` Discipline vs. Capital-Light Networks**: Balance-sheet financials and REITs (`JPM`, `BAC`, `WFC`, `GS`, `BRK-B`, `AMT`, `PLD`) emit `"N/A"` for Standard FCF, True FCF (`FCF - SBC`), SBC % of Standard FCF, and True FCF Margin, while capital-light networks, exchanges, and ratings agencies (`V`, `MA`, `SPGI`, `ICE`, `MCO`) remain on Standard FCF.
7. **Factual Non-Advisory Framing**: Historical accounting facts only — zero ratings, price targets, or buy/sell recommendations.

---

## Included 1,070-Formula Multi-Tab Workbook (`workbook/`)

For interactive offline modeling in Excel, LibreOffice Calc, or Google Sheets (`File → Import → Upload`), download the bundled multi-tab workbook:

| File | Description |
|---|---|
| [`workbook/weightedshares-sp500-top50-dilution.xlsx`](workbook/weightedshares-sp500-top50-dilution.xlsx) | Complete 3-tab workbook (`Summary_5Y_Top50`, `Annual_SEC_Audit_Trail`, `Custom_Ticker_Calculator`) with 1,070 live Excel/Sheets formulas and cached values |
| [`workbook/summary-5y-top50.csv`](workbook/summary-5y-top50.csv) | Formula-bearing 5-year summary export |
| [`workbook/annual-sec-audit-trail.csv`](workbook/annual-sec-audit-trail.csv) | Formula-bearing 250-row annual audit trail export |
| [`workbook/custom-ticker-calculator.csv`](workbook/custom-ticker-calculator.csv) | Editable single-company calculator pre-seeded with `AAPL` FY2022–FY2026 SEC 10-K data and `"Standard"` / `"Financial/REIT"` toggle |
| [`workbook/README.md`](workbook/README.md) | Full tab & formula documentation |

---

## Runnable Analysis Scripts (Python, SQL, Node MCP)

All examples under [`examples/`](examples/) work out of the box with zero API keys:

| Script | Stack | Purpose |
|---|---|---|
| [`examples/analyze_dilution.py`](examples/analyze_dilution.py) | Python 3 (stdlib) | Reproduces Top Net Cannibals & Highest SBC % of Standard FCF (excluding Financial/REIT rows) |
| [`examples/query_duckdb.sql`](examples/query_duckdb.sql) | DuckDB SQL | Sector-level SBC burden vs. True FCF aggregation and single-issuer annual 10-K audit query |
| [`examples/mcp_query.mjs`](examples/mcp_query.mjs) | Node 22+ | Queries `https://weightedshares.com/mcp` for any U.S. ticker's live 5-year SEC 10-K audit |

---

## Public SEC EDGAR MCP Server (AI & Research Agents)

Query filing-level buybacks, SBC, RSU tax withholdings, SBC-adjusted FCF, and 13F superinvestor dilution across 10,400+ U.S. public companies via WeightedShares' read-only Streamable HTTP MCP endpoint (`https://weightedshares.com/mcp`, no API key required):

```bash
curl -sS -X POST https://weightedshares.com/mcp \
  -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_company_buybacks_sbc","arguments":{"ticker":"AAPL","period":"5y"}}}'
```

Available read-only MCP tools:
- `get_company_buybacks_sbc` — 3y / 5y / 10y / max SEC XBRL buybacks, SBC, RSU tax, FCF, cover vs. diluted shares, and anomaly flags
- `compare_companies_dilution` — Side-by-side SEC 10-K dilution audit for two U.S. tickers
- `get_sec_screen` — Flagship quantitative SEC screens
- `get_superinvestor_dilution` — Latest SEC Form 13F-HR / 13F-NT superinvestor holdings dilution check
- `search_sec_companies` — Search across 10,400+ SEC-registered issuers by ticker or company name

---

## Awesome SEC EDGAR & Capital Allocation Resources

### Official SEC EDGAR APIs, Forms & Regulations
- [**SEC EDGAR Application Programming Interfaces**](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) — Official CompanyFacts (`data.sec.gov/api/xbrl/companyfacts/CIK##########.json`), Submissions, and Frames JSON APIs (always send a descriptive `User-Agent` header per SEC fair-access policy)
- [**SEC EDGAR Developer Documentation**](https://www.sec.gov/edgar/sec-api-documentation) — Rate-limit rules, CIK zero-padding conventions, and XBRL frame endpoints
- [**SEC Financial Statement Data Sets**](https://www.sec.gov/data-research/sec-markets-data/financial-statement-data-sets) — Quarterly bulk TSV dumps of numeric XBRL facts across all filers
- [**SEC EDGAR Company Search**](https://www.sec.gov/edgar/searchedgar/companysearch) — Direct browser lookup for 10-K, 10-Q, 8-K, Form 4, and 13F filings
- [**SEC Inline XBRL (iXBRL) Viewer**](https://www.sec.gov/ixviewer/ix.html) — Official interactive tag inspector for verifying XBRL line items directly inside 10-K filings
- [**SEC Form 10-K Official Instructions (PDF)**](https://www.sec.gov/files/form10-k.pdf) — Annual report cover-page share count and Item 5 / Item 8 disclosure rules
- [**SEC Form 13F Official Instructions (PDF)**](https://www.sec.gov/files/form13f.pdf) — Institutional investment manager quarterly equity holdings reporting rules
- [**SEC Forms 3, 4 & 5 Instructions (PDF)**](https://www.sec.gov/files/forms-3-4-5.pdf) — Beneficial ownership & insider transaction (Form 4) filing rules
- [**SEC Form S-8 Registration Statement (PDF)**](https://www.sec.gov/files/forms-8.pdf) — Employee benefit plan and equity compensation share pool registration rules
- [**17 CFR § 240.10b-18 (eCFR)**](https://www.ecfr.gov/current/title-17/chapter-II/part-240/section-240.10b-18) — Official U.S. federal rule governing the open-market issuer share-repurchase safe harbor

### Open-Source SEC, XBRL & Financial Analysis Libraries
- [**edgartools**](https://github.com/dgunning/edgartools) — Fast Pythonic library for querying SEC EDGAR filings, XBRL statements, Form 4, and 13F-HR
- [**Arelle**](https://github.com/Arelle/Arelle) — Open-source XBRL validation, taxonomy, and parsing platform
- [**sec-edgar-downloader**](https://github.com/jadchaar/sec-edgar-downloader) — Bulk SEC filing downloader for 10-K, 10-Q, 8-K, and proxy statements
- [**sec-edgar**](https://github.com/sec-edgar/sec-edgar) — Async Python SEC EDGAR filing scraper and bulk download toolkit
- [**sec-parser**](https://github.com/alphanome-ai/sec-parser) — Semantic parser converting SEC HTML filings into structured document trees
- [**datamule-python**](https://github.com/john-friedman/datamule-python) — High-throughput Python toolkit for SEC filing downloads and parsing
- [**OpenBB**](https://github.com/OpenBB-finance/OpenBB) — Open-source investment research platform integrating SEC filings and equity fundamentals
- [**FinanceToolkit**](https://github.com/JerBouma/FinanceToolkit) — Open-source Python financial ratio, valuation, and capital-structure toolkit
- [**FinanceDatabase**](https://github.com/JerBouma/FinanceDatabase) — Open classification database covering 300,000+ equities, ETFs, and funds
- [**yfinance**](https://github.com/ranaroussi/yfinance) — Python market-price and corporate-action companion library
- [**DuckDB**](https://github.com/duckdb/duckdb) — In-process analytical SQL database ideal for querying CSV/Parquet SEC datasets locally
- [**Polars**](https://github.com/pola-rs/polars) — High-performance Rust/Python DataFrame engine for multi-year XBRL panel analysis
- [**pandas**](https://github.com/pandas-dev/pandas) & [**pandas-datareader**](https://github.com/pydata/pandas-datareader) — Core Python tabular data analysis stack
- [**Apache Arrow**](https://github.com/apache/arrow) — Columnar in-memory format for fast cross-language financial dataset exchange
- [**QuantConnect Lean**](https://github.com/QuantConnect/Lean) — Open-source systematic research and backtesting engine
- [**Alphalens**](https://github.com/quantopian/alphalens) — Equity factor and alpha-decay tearsheet analysis library
- [**Machine Learning for Trading**](https://github.com/stefan-jansen/machine-learning-for-trading) — Open-source quantitative equity research notebooks
- [**Awesome Quant**](https://github.com/wilsonfreitas/awesome-quant) — Community directory of quantitative finance libraries across Python, R, C++, and Julia
- [**Model Context Protocol Specification**](https://github.com/modelcontextprotocol/specification) — Open specification powering agentic SEC EDGAR tools

### Capital Allocation, Share Repurchases & SBC Research Literature
- [**Berkshire Hathaway Shareholder Letters Archive**](https://www.berkshirehathaway.com/letters/letters.html) — Warren Buffett's primary-source discussions on intrinsic-value buybacks, per-share compounding, and stock-based compensation accounting
- [**Aswath Damodaran — NYU Stern Data Library**](https://pages.stern.nyu.edu/~adamodar/) & [**S&P 500 Earnings & Cash Returns Dataset**](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/spearn.htm) — Annual datasets tracking U.S. dividends, buybacks, and free cash flow across sectors
- [**Musings on Markets (Aswath Damodaran)**](https://aswathdamodaran.blogspot.com/) — Deep-dive valuation essays on stock-based compensation, dilution, and capital returns
- [**Harvard Law School Forum on Corporate Governance — Share Repurchases**](https://corpgov.law.harvard.edu/tag/share-repurchases/) — Legal, governance, and empirical commentary on buyback programs and Rule 10b-18
- **Middleton, Dodd & Baird (2019)** — [*Quantitative Earnings Enhancement from Share Buybacks*](https://arxiv.org/abs/1911.04199) — Analytical framework quantifying EPS impact and leverage trade-offs in buybacks
- **Guéant, Pu & Royer (2013)** — [*Accelerated Share Repurchase: Pricing and Execution Strategy*](https://arxiv.org/abs/1312.5617) — Mathematical modeling of ASR buyback contracts
- **Guéant (2014)** — [*Optimal Execution of ASR Contracts with Fixed Notional*](https://arxiv.org/abs/1410.1481) — Stochastic control framework for corporate share-repurchase execution
- **Guéant, Manziuk & Pu (2019)** — [*Accelerated Share Repurchase and Other Buyback Programs: What Neural Networks Can Bring*](https://arxiv.org/abs/1907.09753) — Comparative study of modern buyback contract pricing
- **Corti, Daluiso & Pallavicini (2026)** — [*Optimal Strategy and Deep Hedging for Share Repurchase Programs*](https://arxiv.org/abs/2601.18686) — Deep-hedging optimization for institutional share-repurchase programs

---

## Contributing & License

Pull requests adding verified SEC EDGAR open-source tools, primary-source accounting literature, or audit improvements are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

Released under the [MIT License](LICENSE).
