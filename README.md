# S&P 500 Buybacks vs. SBC & Dilution Open Dataset (498 USD 10-K Constituents · CSV & Parquet)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-weightedshares-sp500-buybacks-sbc-open-dataset-6f044ddf/badge.svg)](https://www.tensorblock.co/mcp/servers/github-weightedshares-sp500-buybacks-sbc-open-dataset-6f044ddf)

[![Weekly SEC Sync](https://github.com/weightedshares/sp500-buybacks-sbc-open-dataset/actions/workflows/weekly-sec-sync.yml/badge.svg)](https://github.com/weightedshares/sp500-buybacks-sbc-open-dataset/actions/workflows/weekly-sec-sync.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Coverage: 498 S&P 500 | 2,476 SEC 10-K Rows](https://img.shields.io/badge/Coverage-498%20S%26P%20500%20%7C%202%2C476%2010--K%20Rows-green.svg)](data/sp500-full-5y-summary.csv)
[![10-K Footnotes: 535 Issuers | 1,815 Verbatim SEC Quotes](https://img.shields.io/badge/10--K%20Footnotes-535%20Issuers%20%7C%20100%25%20SEC%20Verbatim-0ea5e9.svg)](data/sp500_10k_footnotes_latest.csv)
[![Share-Count Bridge: 528 Issuers | 1,505 1Y-5Y Waterfalls (0-Error)](https://img.shields.io/badge/Share--Count%20Bridge-528%20Issuers%20%7C%201%2C505%20Rows%20(0--Error)-7c3aed.svg)](data/sp500-share-count-bridge.csv)
[![Open Live Google Sheet (No Login Required)](https://img.shields.io/badge/Google%20Sheets-Open%20Live%20Sheet%20(No%20Login%20Required)%20%E2%86%97-16a34a?logo=googlesheets&logoColor=white)](https://docs.google.com/spreadsheets/d/1kkaWyMC0lOvZ6igUan5KPSc-1A_bhtegYbSsZIsVs0o/edit?usp=sharing)

> ### 📊 **[Open Live Google Sheet (No Login Required) ↗](https://docs.google.com/spreadsheets/d/1kkaWyMC0lOvZ6igUan5KPSc-1A_bhtegYbSsZIsVs0o/edit?usp=sharing)** &nbsp;|&nbsp; **[Make a Copy ↗](https://docs.google.com/spreadsheets/d/1kkaWyMC0lOvZ6igUan5KPSc-1A_bhtegYbSsZIsVs0o/copy)**
> Instant anonymous read-only access (0 login wall, 0 `#REF!`, auto-synced): **6 Tabs · 1,121 live formulas · 1,505-row 1Y/3Y/5Y Share-Count Bridge Waterfall · 535 SEC `10-K`/`20-F` deep footnotes · 498 S&P 500 5Y summaries & annual SEC EDGAR audit trail**.

Open, audited **Full S&P 500 SEC EDGAR `10-K` / `20-F`** dataset (**498 CIK-deduplicated USD `10-K` constituents · 2,476 annual SEC filings · 11 GICS sector medians · 535-issuer Deep Footnote Forensics with 1,815 verbatim SEC substring citations · 528-issuer / 1,505-row 1Y/3Y/5Y Share-Count Bridge Waterfall**) comparing **Cash Buybacks, Stock-Based Compensation (SBC), RSU Tax Withholdings, Remaining Buyback Authorizations, Accelerated Share Repurchases (ASR), Hidden Warrant / M&A Overhang, Exact `unit=shares` Beginning-to-Ending Share Reconciliations, Cover-Page vs. Weighted-Average Diluted Shares, and SBC-Adjusted Free Cash Flow (`FCF - SBC`)**, shipped in **RFC-4180 CSV + Snappy Apache Parquet** alongside a **1,121-formula multi-tab Excel/Google Sheets workbook**, live `=IMPORTDATA` feeds, runnable DuckDB / Python / MCP scripts, and a curated SEC EDGAR & capital-allocation library.

- **Live Screener & 10,400+ SEC Company Audits**: [https://weightedshares.com](https://weightedshares.com)
- **SEC Accounting Guardrails & Methodology**: [https://weightedshares.com/methodology](https://weightedshares.com/methodology)
- **RSU Tax Withholding Calculator**: [https://weightedshares.com/calculator/rsu-tax-withholding](https://weightedshares.com/calculator/rsu-tax-withholding)

> **Single-Window Unification Guarantee (`v1.1.0`)**: Every summary artifact in this repository — `sp500-full-5y-summary.csv/.parquet` (498), `sp500-151-flagship-summary.csv` (142 covered flagship), `latest-top50-summary.csv` (50), and `workbook/weightedshares-sp500-top50-dilution.xlsx` (1,121 live formulas) — is generated from **one canonical per-company SEC 10-K builder** and verified by CI for **`< 1e-9` cross-file parity** (zero window or percentage contradictions across files).
>
> **Factual Historical SEC Data Disclaimer**: Every number traces verbatim to public SEC EDGAR `10-K` / `10-K/A` XBRL filings. Cash buybacks and non-cash GAAP SBC are presented side by side alongside actual diluted share-count movement — buyback dollars do not directly cause exact share-count reductions, nor does GAAP SBC equal exact share dilution. Strictly historical accounting data — **not** investment advice, a stock rating, a price target, or a buy/sell recommendation.

---

## Contents

- [Dataset Catalog (CSV, Parquet & 1,121-Formula Workbook)](#dataset-catalog-csv-parquet--1121-formula-workbook)
- [Quick Start: Google Sheets, Python & DuckDB](#quick-start-google-sheets-python--duckdb)
- [Exact Share-Count Bridge Waterfall (528 Issuers · 1,505 1Y/3Y/5Y SEC Reconciliations)](#exact-share-count-bridge-waterfall-528-issuers--1505-1y3y5y-sec-reconciliations)
- [Remaining Buyback Authorization, ASR, RSU Tax Policy & Hidden Warrant / M&A Overhang](#remaining-buyback-authorization-asr-rsu-tax-policy--hidden-warrant--ma-overhang)
- [Live Audited 498 S&P 500 Sector Medians & Leaderboards](#live-audited-498-sp-500-sector-medians--leaderboards)
- [The 7 Hard SEC Accounting Iron Laws Enforced](#the-7-hard-sec-accounting-iron-laws-enforced)
- [Runnable Analysis Scripts (Python, DuckDB SQL, Node MCP)](#runnable-analysis-scripts-python-duckdb-sql-node-mcp)
- [Public SEC EDGAR MCP Server](#public-sec-edgar-mcp-server-ai--research-agents)
- [Awesome SEC EDGAR & Capital Allocation Resources](#awesome-sec-edgar--capital-allocation-resources)
- [Contributing & License](#contributing--license)

---

## Dataset Catalog (CSV, Parquet & 1,121-Formula Workbook)

| File | Format | Scope | Description |
|---|---|---|---|
| [`data/sp500-full-5y-summary.csv`](data/sp500-full-5y-summary.csv) | RFC-4180 CSV | **498 S&P 500** (43 cols) | Full S&P 500 USD `10-K` canonical 5-year summaries (`417` Standard FCF + `81` Financial/REIT `N/A`); recent spin-offs `HONA`/`VYLR` have 0 annual `10-K`s |
| [`data/sp500-full-5y-summary.parquet`](data/sp500-full-5y-summary.parquet) | Apache Parquet (Snappy) | **498 S&P 500** | Typed Arrow/Parquet mirror (`N/A` → `null`, `< 1e-9` parity with CSV) |
| [`data/sp500-full-annual-ledger.csv`](data/sp500-full-annual-ledger.csv) | RFC-4180 CSV | **2,476 annual rows** | Multi-year SEC `10-K` ledger with CIK, Accession Number, exact XBRL tags, EDGAR URLs & M&A/anti-dilutive flags |
| [`data/sp500-full-annual-ledger.parquet`](data/sp500-full-annual-ledger.parquet) | Apache Parquet (Snappy) | **2,476 annual rows** | Typed Arrow/Parquet mirror (`252 KB` Snappy compressed) |
| [`data/sp500-gics-sector-medians.csv`](data/sp500-gics-sector-medians.csv) | RFC-4180 CSV | **11 GICS sectors** | Sector medians across all 498 constituents (`Financials` & `Real Estate` industrial FCF explicitly `N/A`) |
| [`data/sp500-151-flagship-summary.csv`](data/sp500-151-flagship-summary.csv) | RFC-4180 CSV | **142 / 151 flagship** | Covered WeightedShares flagship roster (`130` S&P 500 + `12` non-S&P 500 USD `10-K` tech issuers) in unified schema |
| [`data/latest-top50-summary.csv`](data/latest-top50-summary.csv) | RFC-4180 CSV | **Top 50 roster** | Top 50 workbook roster in exact unified canonical summary schema |
| [`data/annual-ledger-top50.csv`](data/annual-ledger-top50.csv) | RFC-4180 CSV | **250 annual rows** | Top 50 annual SEC `10-K` audit trail in exact unified annual ledger schema |
| [`data/sp500-share-count-bridge.csv`](data/sp500-share-count-bridge.csv) | RFC-4180 CSV (`CC BY 4.0`) | **528 issuers · 1,505 rows** (29 cols) | **NEW (`v1.3.0`)**: Exact `unit=shares` beginning-to-ending Share-Count Bridge across `1Y`/`3Y`/`5Y` windows (`1,015` full `waterfall` + `490` `net_movement_fallback`, **100% zero-error accounting identity**, exact XBRL tags & SEC accession URLs) |
| [`data/sp500_10k_footnotes_latest.csv`](data/sp500_10k_footnotes_latest.csv) | RFC-4180 CSV | **535 issuers** (20 cols) | (`v1.2.0`) SEC `10-K` (524) & `20-F` (11) deep footnote forensics — remaining buyback authorizations (`$1.69T` across 390 issuers), ASR contracts (48), RSU tax folding policy (`124 folded` / `232 separate`), hidden warrant & M&A overhang notes (200), anti-dilutive excluded shares (345), and `1,815/1,815` verbatim SEC substring quotes |
| [`workbook/weightedshares-sp500-top50-dilution.xlsx`](workbook/weightedshares-sp500-top50-dilution.xlsx) | OOXML `.xlsx` | **3 tabs · 1,121 formulas** | Interactive Excel/Google Sheets workbook (`Summary_5Y_Top50`, `Annual_SEC_Audit_Trail`, `Custom_Ticker_Calculator` + [`workbook/README.md`](workbook/README.md)) |

---

## Quick Start: Google Sheets, Python & DuckDB

### 1. Google Sheets (Instant Live Sheet or `=IMPORTDATA`)
Open the pre-built, auto-synced 6-tab workbook directly with zero login: **[Open Live Google Sheet (No Login Required) ↗](https://docs.google.com/spreadsheets/d/1kkaWyMC0lOvZ6igUan5KPSc-1A_bhtegYbSsZIsVs0o/edit?usp=sharing)** · **[Make a Copy ↗](https://docs.google.com/spreadsheets/d/1kkaWyMC0lOvZ6igUan5KPSc-1A_bhtegYbSsZIsVs0o/copy)**

Or paste into cell `A1` of any Google Sheet (`sheets.new`) for all **498 S&P 500 constituents**:

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500-full-5y-summary.csv")
```

Pull the **1,505-Row 1Y/3Y/5Y Share-Count Bridge Waterfall** (`528` S&P 500 & flagship issuers, strict `unit=shares`, zero-error accounting identity):

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500-share-count-bridge.csv")
```

Pull all **11 GICS sector medians** into a second tab:

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500-gics-sector-medians.csv")
```

Or pull the **535-Issuer SEC 10-K/20-F Deep Footnote Forensics** dataset (remaining buyback authorizations, ASR contracts, RSU tax policy, hidden warrant & M&A overhang, verbatim SEC quotes):

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500_10k_footnotes_latest.csv")
```

Or pull the **Top 50** unified summary (`latest-top50-summary.csv`) or **250-row Top 50 annual ledger** (`annual-ledger-top50.csv`):

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/latest-top50-summary.csv")
```

### 2. Python (`pandas` / `pyarrow` over Parquet or CSV)
```python
import pandas as pd

# Fast typed Parquet (local clone) or direct GitHub Raw CSV:
url = "https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500-full-5y-summary.csv"
df = pd.read_csv(url, na_values=["N/A"])
assert df.loc[df["true_fcf_status"] == "EXCLUDED_FINANCIAL_OR_REIT", "true_fcf_usd"].isna().all()
print(df[df["diluted_interval_count"] >= 4].sort_values("diluted_change_pct")[["ticker", "window_span", "diluted_change_pct", "buybacks_usd", "sbc_usd", "true_fcf_usd"]].head(10))
```

### 3. DuckDB SQL directly over Snappy Parquet
```sql
SELECT ticker, gics_sector, window_span, ROUND(diluted_change_pct, 2) AS dil_chg_pct,
       ROUND(buybacks_usd / 1e9, 2) AS buybacks_b, ROUND(sbc_usd / 1e9, 2) AS sbc_b, true_fcf_status
FROM read_parquet('data/sp500-full-5y-summary.parquet')
WHERE true_fcf_status = 'STANDARD_FCF' AND diluted_interval_count >= 4
ORDER BY diluted_change_pct ASC
LIMIT 15;
```

---

## Exact Share-Count Bridge Waterfall (528 Issuers · 1,505 1Y/3Y/5Y SEC Reconciliations)

Dollar buybacks and GAAP SBC expenses cannot be added to or subtracted from share counts directly. [`data/sp500-share-count-bridge.csv`](data/sp500-share-count-bridge.csv) (`v1.3.0`, licensed `CC BY 4.0`) reconciles **actual share counts strictly in `unit=shares`** across **528 S&P 500 & flagship issuers** (**1,505 rows** spanning `1Y`, `3Y`, and `5Y` windows) using SEC EDGAR XBRL tags, accession numbers, and direct filing links — with **1,505/1,505 (`100%`) zero-error accounting identity**:

```text
Beginning Shares
  + SBC Issuances (shares)
  + Other Issuances (shares)
  − Repurchases Retired (shares)
  − RSU Tax Surrenders (shares)
  + Other / Unexplained Delta (shares)
= Ending Shares   (exact to 0 shares across all 1,505 rows)
```

### Share-Count Bridge Coverage Breakdown

| Dimension | Coverage | Details |
|---|---|---|
| **Unique Issuers & Total Rows** | **528 issuers · 1,505 rows** | S&P 500 & WeightedShares flagship universe (`528` `latest1y` [1Y], `510` `multi3y` [488 3Y + 22 2Y], `467` `multi5y` [427 5Y + 40 4Y]) |
| **Bridge Mode (`mode`)** | **1,015** `waterfall` · **490** `net_movement_fallback` | Full SEC component decomposition whenever XBRL share-flow tags exist; transparent fallback when an issuer omits share-unit flow tags |
| **Share Basis (`basis`)** | **782** `period_end_basic` · **487** `weighted_average_diluted` · **236** `cover_page_basic` | Basis is locked identically between beginning and ending dates — never mixing cover-page shares with weighted-average diluted shares |
| **SEC Component Coverage** | **584** repurchases retired · **678** SBC share issuances · **59** RSU tax surrenders · **47** other issuances | Every populated flow preserves its exact XBRL tag (`repurchases_xbrl_tag`, `sbc_xbrl_tag`, `rsu_tax_xbrl_tag`) and SEC EDGAR accession URL |
| **Exact Zero-Unexplained Waterfalls** | **44** rows (e.g., `MSFT`, `QCOM`, `HD`, `CI`, `CB`) | Rows where SEC XBRL share-flow tags alone reconcile `Beginning → Ending` with **`0` unexplained shares** |

### Selected Multi-Year Share-Count Bridge Highlights (Strict `unit=shares`)

_Historical SEC EDGAR share-count reconciliations only — not investment advice. `Other / Unexplained` captures corporate actions, treasury-stock reissuances, M&A equity consideration, or un-tagged share movements needed to close the exact identity._

| Ticker | Company | Window | Basis | Beginning | + SBC Iss. | + Other Iss. | − Buybacks Ret. | − RSU Tax Surr. | Other / Unexp. | Ending | Net Chg |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [**AAPL**](https://weightedshares.com/companies/aapl) | Apple Inc. | `2021-2026` (5Y) | `period_end_basic` | 16.43B | +0 | +0 | -2.24B | -0 | +343.5M | 14.53B | -11.53% |
| [**MSFT**](https://weightedshares.com/companies/msft) | Microsoft | `2021-2026` (5Y) | `period_end_basic` | 7.52B | +171.0M | +0 | -263.0M | -0 | 0 | 7.43B | -1.22% |
| [**MPC**](https://weightedshares.com/companies/mpc) | Marathon Petroleum | `2020-2025` (5Y) | `cover_page_basic` | 651.3M | +0 | +0 | -370.0M | -0 | +13.5M | 294.7M | -54.74% |
| [**XOM**](https://weightedshares.com/companies/xom) | ExxonMobil | `2020-2025` (5Y) | `period_end_basic` | 4.23B | +0 | +591.0M | -684.0M | -0 | +39.0M | 4.18B | -1.28% |
| [**MS**](https://weightedshares.com/companies/ms) | Morgan Stanley | `2020-2025` (5Y) | `period_end_basic` | 1.81B | +118.0M | +0 | -414.0M | -0 | +68.8M | 1.58B | -12.55% |
| [**AIG**](https://weightedshares.com/companies/aig) | American International Group | `2020-2025` (5Y) | `period_end_basic` | 861.6M | +25.7M | +0 | -353.0M | -0 | +4.0M | 538.2M | -37.53% |
| [**QCOM**](https://weightedshares.com/companies/qcom) | Qualcomm | `2021-2026` (5Y) | `period_end_basic` | 1.13B | +122.0M | +0 | -175.0M | -0 | 0 | 1.07B | -4.71% |
| [**PLTR**](https://weightedshares.com/companies/pltr) | Palantir Technologies | `2021-2025` (4Y) | `period_end_basic` | 2.03B | +190.8M | +0 | -0 | -0 | +172.9M | 2.39B | +17.94% |
| [**NRG**](https://weightedshares.com/companies/nrg) | NRG Energy | `2020-2025` (5Y) | `period_end_basic` | 244.2M | +14.5K | +4.0M | -60.2M | -37.0M | +39.3M | 190.4M | -22.05% |
| [**HD**](https://weightedshares.com/companies/hd) | Home Depot (The) | `2020-2025` (5Y) | `period_end_basic` | 1.08B | +13.0M | +0 | -94.0M | -0 | 0 | 996.0M | -7.52% |

### Direct Google Sheets & Python Usage

Load all 1,505 Share-Count Bridge rows directly into Google Sheets (`sheets.new`, cell `A1`), or view them immediately in the **`Live_Share_Count_Bridge`** tab of the **[Live Google Sheet ↗](https://docs.google.com/spreadsheets/d/1kkaWyMC0lOvZ6igUan5KPSc-1A_bhtegYbSsZIsVs0o/edit?usp=sharing)**:

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500-share-count-bridge.csv")
```

Verify the zero-error share-count accounting identity across all 1,505 rows in Python:

```python
import pandas as pd

bridge = pd.read_csv(
    "https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500-share-count-bridge.csv"
)
calc_end = (
    bridge["beginning_shares"]
    + bridge["sbc_issuances_shares"]
    + bridge["other_issuances_shares"]
    - bridge["repurchases_retired_shares"]
    - bridge["rsu_tax_surrenders_shares"]
    + bridge["other_unexplained_delta_shares"]
)
assert (calc_end - bridge["ending_shares"]).abs().max() == 0
print(bridge[bridge["window_key"] == "multi5y"].nsmallest(10, "net_change_pct")[
    ["ticker", "start_fy", "end_fy", "beginning_shares", "repurchases_retired_shares", "ending_shares", "net_change_pct"]
])
```

_Interactive 1Y / 3Y / 5Y Share-Count Bridge waterfalls with XBRL tag drawers are live on every covered company page (`https://weightedshares.com/companies/<ticker>`)._

---

## Remaining Buyback Authorization, ASR, RSU Tax Policy & Hidden Warrant / M&A Overhang

Most equity databases stop at XBRL summary tables and miss critical footnote disclosures buried in Item 5 and Item 8 of SEC `10-K` / `20-F` filings. [`data/sp500_10k_footnotes_latest.csv`](data/sp500_10k_footnotes_latest.csv) covers **535 issuers** (all **498** S&P 500 USD `10-K` constituents + **151** WeightedShares flagship rosters + **11** Form `20-F` foreign benchmarks) with **`1,815/1,815` verbatim SEC substring citations** (100% `verified`, deterministic magnitude-audited against SEC quotes and iXBRL scale factors, MIT-licensed).

### Dataset Coverage Snapshot (535 Verified SEC Filings)

| Footnote Dimension | Coverage | What It Exposes |
|---|---|---|
| **Remaining Buyback Authorization (`remaining_auth_usd`)** | **390** active issuers (**`$1.69T`** total) + **4** explicit `$0` | Non-binding board repurchase ceiling remaining as of filing date, expiration date, and verbatim SEC quote (distinct from actual cash executed) |
| **Accelerated Share Repurchases (`has_asr`, `asr_summary`)** | **48** issuers | Upfront bank ASR notional payments, collar/settlement windows, and shares delivered & retired |
| **RSU Tax Withholding Policy (`rsu_tax_folded_into_repurchases`)** | **232** `separate` · **124** `folded` · **144** `not_disclosed` · **35** `unclear` | Identifies companies (e.g., `MSFT`) that fold employee RSU net-share tax settlements into headline common stock repurchases per Guardrail #2 |
| **Hidden Warrant, Multi-Class & M&A Overhang (`ma_or_split_note`)** | **200** issuers | Stock-for-stock M&A issuances, customer/strategic equity warrants, spin-offs, splits, and multi-class conversion mechanics |
| **Anti-Dilutive Excluded Securities (`antidilutive_excluded_shares`)** | **345** issuers | Unvested RSUs, options, warrants, or convertibles excluded from GAAP diluted EPS denominator |

### Notable Footnote Forensics Callouts (Live on WeightedShares)

- [**AAPL**](https://weightedshares.com/companies/aapl) (`$114.0B` remaining auth as of `2026-09-26`): Entered into **`$10.0B` Accelerated Share Repurchases (ASRs)** in May 2026 (completed Aug 2026, `33M` shares delivered & retired); RSU tax withholdings reported `separate` from open-market buybacks.
- [**AMD**](https://weightedshares.com/companies/amd) (`$9.4B` remaining auth): Discloses **9M shares** issued for the ZT Systems acquisition plus an October 2025 **warrant issued to OpenAI OpCo, LLC for up to 160 million common shares at `$0.01/share`**, alongside `9M` anti-dilutive excluded shares.
- [**MSFT**](https://weightedshares.com/companies/msft) (`$40.6B` remaining of `$60.0B` program, no expiration): Explicitly `folded` — employee RSU tax settlements are folded into common stock repurchases under Microsoft's 10-K accounting policy.
- [**JPM**](https://weightedshares.com/companies/jpm) (`$33.423B` remaining under `$50B` July 2025 board authorization): Tracked alongside bank-sector capital-return rules (industrial FCF intentionally `N/A`).
- [**PLTR**](https://weightedshares.com/companies/pltr) (`$860.8M` remaining as of `2025-12-31`): Footnote explicitly flags **`Terminated in January 2026`** — catching stale buyback headlines that miss post-year-end program termination.

### Top 10 Remaining Board Buyback Authorizations (Audited SEC 10-K Footnotes)

_Non-binding board authorization ceilings as disclosed in each issuer's latest SEC `10-K` filing — distinct from actual cash repurchases executed. Historical SEC facts only — not investment advice._

| # | Ticker | Company | Remaining Auth | As-Of Date | Filed Date | ASR Active | RSU Tax Policy | Program Expiry |
|---:|---|---|---:|---|---|---|---|---|
| 1 | [**AAPL**](https://weightedshares.com/companies/aapl) | Apple Inc. | $114.0B | `2026-09-26` | `2026-11-03` | Yes (`$10.0B`) | `separate` | Not specified |
| 2 | [**GOOGL**](https://weightedshares.com/companies/googl) | Alphabet Inc. | $69.5B | `2025-12-31` | `2026-02-05` | No | `separate` | No expiration date |
| 3 | [**NVDA**](https://weightedshares.com/companies/nvda) | NVIDIA Corp. | $58.5B | `2026-01-25` | `2026-02-25` | No | `separate` | Without expiration |
| 4 | [**CRM**](https://weightedshares.com/companies/crm) | Salesforce, Inc. | $50.0B | `February 2026` | `2026-03-02` | No | `separate` | No fixed expiration date |
| 5 | [**MSFT**](https://weightedshares.com/companies/msft) | Microsoft Corp. | $40.6B | `2026-06-30` | `2026-07-29` | No | `folded` | No expiration date |
| 6 | [**CVX**](https://weightedshares.com/companies/cvx) | Chevron Corp. | $36.5B | `2025-12-31` | `2026-02-24` | No | `unclear` | No fixed expiration date |
| 7 | [**MU**](https://weightedshares.com/companies/mu) | Micron Technology | $35.2B | `2026-10-08` | `2026-10-09` | No | `separate` | No expiration date |
| 8 | [**JPM**](https://weightedshares.com/companies/jpm) | JPMorgan Chase & Co. | $33.4B | `2025-12-31` | `2026-02-13` | No | `not_disclosed` | Not specified |
| 9 | [**GS**](https://weightedshares.com/companies/gs) | Goldman Sachs Group | $32.0B | `2025-12-31` | `2026-02-25` | No | `separate` | No set expiration date |
| 10 | [**WFC**](https://weightedshares.com/companies/wfc) | Wells Fargo & Co. | $29.8B | `2025-12-31` | `2026-02-24` | No | `not_disclosed` | Does not expire |

### Direct Google Sheets & Python Usage

Load all 535 SEC footnote records directly into Google Sheets (`sheets.new`, cell `A1`):

```excel
=IMPORTDATA("https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500_10k_footnotes_latest.csv")
```

Filter all `124` issuers that fold RSU tax withholdings into headline buybacks (or all `48` ASR issuers) in Python:

```python
import pandas as pd

fn = pd.read_csv(
    "https://raw.githubusercontent.com/weightedshares/sp500-buybacks-sbc-open-dataset/main/data/sp500_10k_footnotes_latest.csv"
)
folded = fn[fn["rsu_tax_folded_into_repurchases"] == "folded"][
    ["ticker", "company_name", "remaining_auth_usd", "filed_date", "filing_url"]
]
print(f"Issuers folding RSU tax into buybacks: {len(folded)}")
print(folded.head(10))
```

_Every issuer's full footnote breakdown, verbatim SEC quote cards, and EDGAR filing links are also live across all 535 company pages (`https://weightedshares.com/companies/<ticker>`), `/api/companies`, and the public read-only MCP endpoint (`https://weightedshares.com/mcp`)._

---

## Live Audited 498 S&P 500 Sector Medians & Leaderboards

<!-- AUTO-LEADERBOARD:START -->
> **Last Weekly Verification (UTC)**: `2026-12-15T05:55:51.711Z` · **Live SEC EDGAR Engine**: `healthy` (151 flagship issuers synced live, 9,809 annual SEC rows, 22,217 Form 4 rows, latest sync `2026-12-15T05:30:12.963Z`) · **MCP Endpoint**: online (5 tools)
> **Single-Window Open Release (`v1.1.0`)**: **498 S&P 500 USD `10-K` constituents** (2,476 annual SEC filing rows · 385 Standard FCF / 81 Financial-REIT `N/A`) — **100% cross-file parity (`< 1e-9`)** verified across `sp500-full-5y-summary.csv/.parquet`, `sp500-151-flagship-summary.csv`, `latest-top50-summary.csv`, and the 1,121-formula `.xlsx` workbook.

### 1. S&P 500 GICS Sector Medians (All 11 Sectors · 498 Constituents)

_`Financials` (53 balance-sheet financials) and `Real Estate` (28 REITs) explicitly output `N/A` for industrial FCF and True FCF medians per SEC accounting guardrail #6. Full CSV: [`data/sp500-gics-sector-medians.csv`](data/sp500-gics-sector-medians.csv)._

| GICS Sector | Constituents | Median Diluted Chg | Median Diluted CAGR | Median Buybacks/SBC | Median SBC % Rev | Median SBC % FCF | Median True FCF |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Communication Services** | 19 | -5.8% | -1.47% | 3.2x | 1.07% | 12.2% | $8.4B |
| **Consumer Discretionary** | 47 | -9.2% | -2.39% | 9.8x | 0.79% | 7.7% | $6.0B |
| **Consumer Staples** | 32 | -4.0% | -1.01% | 6.8x | 0.46% | 5.0% | $8.4B |
| **Energy** | 21 | -3.8% | -0.96% | 7.3x | 0.63% | 3.2% | $14.5B |
| **Financials** | 76 | -7.0% | -1.80% | 5.2x | 1.61% | N/A | N/A (Fin/REIT) |
| **Health Care** | 60 | -4.7% | -1.20% | 3.9x | 1.19% | 8.3% | $8.7B |
| **Industrials** | 82 | -4.9% | -1.26% | 7.6x | 0.56% | 5.1% | $5.2B |
| **Information Technology** | 76 | -2.5% | -0.62% | 2.3x | 3.77% | 19.9% | $5.2B |
| **Materials** | 24 | -5.2% | -1.32% | 6.8x | 0.46% | 4.8% | $4.7B |
| **Real Estate** | 30 | +5.5% | +1.34% | 1.4x | 1.28% | N/A | N/A (Fin/REIT) |
| **Utilities** | 31 | +5.0% | +1.22% | 2.4x | 0.33% | 7.2% | -$4.5B |

### 2. Top 10 S&P 500 Net Share Cannibals (498-Constituent Universe · 4-Interval Window)

_Ranked by 5-fiscal-year (`4`-interval) percentage reduction in SEC weighted-average diluted shares. Cash buybacks and RSU tax withholding are strictly separated. Historical SEC 10-K facts only — not investment advice._

| # | Ticker | Company | GICS Sector | Window | Diluted Chg | Cash Buybacks | GAAP SBC | True FCF | Buybacks / SBC | Audit & Attribution Notes |
|---:|---|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | [**MPC**](https://weightedshares.com/companies/mpc) | Marathon Petroleum | Energy | `FY2021-FY2025` | -52.0% | $40.8B | $749M | $39.2B | 54.5x | `cover_diluted_divergence_gt_12pct` |
| 2 | [**MGM**](https://weightedshares.com/companies/mgm) | MGM Resorts | Consumer Discretionary | `FY2021-FY2025` | -43.1% | $9.4B | $381M | $5.9B | 24.7x | `CLEAN` |
| 3 | [**SYF**](https://weightedshares.com/companies/syf) | Synchrony Financial | Financials | `FY2021-FY2025` | -34.3% | $11.3B | N/A | N/A (Fin/REIT) | N/A | `financial_reit_fcf_excluded` |
| 4 | [**AIG**](https://weightedshares.com/companies/aig) | American International Group | Financials | `FY2021-FY2025` | -34.1% | $23.2B | $1.2B | N/A (Fin/REIT) | 19.6x | `financial_reit_fcf_excluded` |
| 5 | [**GM**](https://weightedshares.com/companies/gm) | General Motors | Consumer Discretionary | `FY2021-FY2025` | -33.7% | $26.7B | $1.8B | $49.5B | 14.7x | `cover_diluted_divergence_gt_12pct` |
| 6 | [**DVA**](https://weightedshares.com/companies/dva) | DaVita | Health Care | `FY2021-FY2025` | -31.0% | $5.3B | $553M | $6.0B | 9.6x | `cover_diluted_divergence_gt_12pct` |
| 7 | [**EBAY**](https://weightedshares.com/companies/ebay) | eBay Inc. | Consumer Discretionary | `FY2021-FY2025` | -29.4% | $17.2B | $2.7B | $6.6B | 6.3x | `antidilutive_eps_flip` |
| 8 | [**CHTR**](https://weightedshares.com/companies/chtr) | Charter Communications | Communication Services | `FY2021-FY2025` | -28.6% | $35.3B | $2.9B | $22.1B | 12.1x | `CLEAN` |
| 9 | [**VST**](https://weightedshares.com/companies/vst) | Vistra Corp. | Utilities | `FY2021-FY2025` | -28.3% | $6.0B | $400M | $5.1B | 14.9x | `antidilutive_eps_flip` |
| 10 | [**STLD**](https://weightedshares.com/companies/stld) | Steel Dynamics | Materials | `FY2021-FY2025` | -28.2% | $6.4B | $314M | $6.8B | 20.4x | `CLEAN` |

### 3. Top 10 S&P 500 Net Share Diluters (498-Constituent Universe · Full M&A & Corporate Action Attribution)

_Share-count expansion frequently reflects stock-for-stock M&A (e.g., `AMD`/Xilinx, `SPGI`/IHS Markit, `COF`/Discover, `O`/VEREIT, `VICI`/MGP, `TKO`/UFC-WWE, `AVGO`/VMware), equity raises, or anti-dilutive GAAP EPS flips — not employee SBC alone. Always read the Attribution column alongside linked SEC 10-K filings._

| # | Ticker | Company | GICS Sector | Window | Diluted Chg | GAAP SBC | SBC % Rev | Cash Buybacks | True FCF | Audit & Attribution Notes |
|---:|---|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | [**EXE**](https://weightedshares.com/companies/exe) | Expand Energy | Energy | `FY2020-FY2025` | +2359.5% | $160M | 0.4% | $1.5B | $4.6B | `M&A: FY2024-FY2025 Chesapeake Energy / Southwestern Energy merger creati · split_or_ma_discontinuity; antidilutive_eps_flip` |
| 2 | [**CVNA**](https://weightedshares.com/companies/cvna) | Carvana | Consumer Discretionary | `FY2021-FY2025` | +170.8% | $368M | 0.5% | N/A | -$2.9B | `Diluted share discontinuity (>40% YoY: FY2022->FY2023: +98.93%, FY2024-> · split_or_ma_discontinuity; antidilutive_eps_flip` |
| 3 | [**APO**](https://weightedshares.com/companies/apo) | Apollo Global Management | Financials | `FY2021-FY2025` | +150.9% | $4.3B | 4.0% | $3.2B | N/A (Fin/REIT) | `M&A: FY2022 Athene Holding all-stock merger (+147.2% FY2021->FY2022 dilu · financial_reit_fcf_excluded; split_or_ma_discontinuity` |
| 4 | [**O**](https://weightedshares.com/companies/o) | Realty Income | Real Estate | `FY2021-FY2025` | +119.0% | $178M | 0.9% | N/A | N/A (Fin/REIT) | `M&A: FY2022 VEREIT all-stock merger (+47.6% YoY diluted jump) and FY2024 · financial_reit_fcf_excluded; split_or_ma_discontinuity` |
| 5 | [**EQT**](https://weightedshares.com/companies/eqt) | EQT Corporation | Energy | `FY2021-FY2025` | +90.5% | $342M | 1.1% | $623M | $6.9B | `antidilutive_eps_flip; cover_diluted_divergence_gt_12pct` |
| 6 | [**HOOD**](https://weightedshares.com/companies/hood) | Robinhood Markets | Financials | `FY2021-FY2025` | +86.6% | $3.7B | 29.7% | $1.5B | N/A (Fin/REIT) | `Diluted share discontinuity (>40% YoY: FY2021->FY2022: +78.45%) — reflec · financial_reit_fcf_excluded; multi_class_share_structure` |
| 7 | [**VICI**](https://weightedshares.com/companies/vici) | Vici Properties | Real Estate | `FY2021-FY2025` | +84.2% | $72M | 0.5% | N/A | N/A (Fin/REIT) | `M&A: FY2022 MGM Growth Properties (MGP) acquisition (+52.4% YoY diluted  · financial_reit_fcf_excluded; split_or_ma_discontinuity` |
| 8 | [**COHR**](https://weightedshares.com/companies/cohr) | Coherent Corp. | Information Technology | `FY2022-FY2026` | +67.7% | $695M | 2.7% | $0 | -$1.0B | `antidilutive_eps_flip; cover_diluted_divergence_gt_12pct` |
| 9 | [**FANG**](https://weightedshares.com/companies/fang) | Diamondback Energy | Energy | `FY2021-FY2025` | +63.7% | $332M | 0.7% | $3.3B | N/A | `split_or_ma_discontinuity; cover_diluted_divergence_gt_12pct` |
| 10 | [**WELL**](https://weightedshares.com/companies/well) | Welltower | Real Estate | `FY2021-FY2025` | +59.2% | $1.7B | 4.8% | $0 | N/A (Fin/REIT) | `financial_reit_fcf_excluded` |
<!-- AUTO-LEADERBOARD:END -->

---

## The 7 Hard SEC Accounting Iron Laws Enforced

1. **Cover-Page Shares Strictly Separate from Weighted-Average Diluted Shares**: Point-in-time cover-page shares (`dei:EntityCommonStockSharesOutstanding`) and period-average EPS denominators (`us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding`) always occupy separate columns and are never substituted for one another.
2. **Never Sum Cash Buybacks + RSU Tax Withholding**: `buybacks_usd` and `rsu_tax_withholding_usd` remain strictly separated. Issuers such as `MSFT` that fold employee RSU tax settlements into common stock repurchases per their 10-K are explicitly flagged `rsu_tax_folded_in_repurchases`.
3. **Never Compute Implied Average Buyback Price**: `buybacks_usd / repurchased_shares` is omitted because cash-flow settlement timing and share-program trade-date scopes do not align across SEC filings (e.g., `LOW`).
4. **Strict USD Domestic `10-K` Hygiene**: Only verified `USD` `10-K` / `10-K/A` filings enter the dataset; non-USD units (`EUR`, `DKK`, `TWD`, `CNY`) are never coerced into `*_usd` columns.
5. **Multi-Class Economic Equivalence**: Unequal economic share classes are never naively summed (`BRK-B` preserves `1 Class A = 1,500 Class B` economic equivalence; multi-class structures such as `GOOGL`, `META`, `V`, `MA`, `PLTR` are explicitly labeled).
6. **Financial & REIT `N/A` Discipline vs. Capital-Light Networks**: Balance-sheet financials (`53` firms) and REITs (`28` firms) output `"N/A"` in CSV/Excel and `null` in Parquet (`true_fcf_status = EXCLUDED_FINANCIAL_OR_REIT`), and `Financials` / `Real Estate` are excluded from industrial FCF sector medians (`N/A`). Capital-light financial networks, exchanges, and ratings agencies (`V`, `MA`, `SPGI`, `MCO`, `MSCI`, `ICE`, `CME`) remain on `STANDARD_FCF`.
7. **Anti-Dilutive Flips & Full M&A Attribution**: Net-loss `Basic === Diluted` flips (`CRWD`, `NET`, `RBLX`, `DASH`, `OKTA`) and major all-stock M&A jumps (`AMD/Xilinx`, `SPGI/IHS Markit`, `AVGO/VMware`, `COF/Discover`, `CRM/Slack`, `XOM/Pioneer`, `SNPS/Ansys`, `O/VEREIT`, `VICI/MGP`, `TKO/UFC-WWE`) are explicitly attributed in `ma_event_note` and `audit_flags`.

---

## Runnable Analysis Scripts (Python, DuckDB SQL, Node MCP)

All examples under [`examples/`](examples/) run out of the box with zero API keys:

| Script | Stack | Purpose |
|---|---|---|
| [`examples/analyze_dilution.py`](examples/analyze_dilution.py) | Python 3 (stdlib) | Reproduces 498-constituent Top Net Cannibals & Highest SBC % of Standard FCF |
| [`examples/query_duckdb.sql`](examples/query_duckdb.sql) | DuckDB SQL | Queries `sp500-full-5y-summary.parquet`, `sp500-gics-sector-medians.csv`, and `sp500-full-annual-ledger.parquet` |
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
- [**DuckDB**](https://github.com/duckdb/duckdb) — In-process analytical SQL database ideal for querying Parquet/CSV SEC datasets locally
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

Released under the [MIT License](LICENSE). `data/sp500-share-count-bridge.csv` additionally carries per-row `CC BY 4.0` open-data attribution metadata.
