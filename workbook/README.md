# WeightedShares Full S&P 500 Open Dataset & Unified-Window SEC Dilution Workbook (`v1.1.0`)

Audited multi-year **Buybacks vs. Stock-Based Compensation (SBC), Cover-Page vs. Weighted-Average Diluted Share Count, and True FCF (`FCF - SBC`)** open dataset and live-formula spreadsheet workbook sourced 100% verbatim from SEC EDGAR `10-K` XBRL filings via `datasets/sp500-dilution-audit/`.

- **Live Screener & Company Pages**: https://weightedshares.com
- **SEC Accounting Methodology**: https://weightedshares.com/methodology
- **License**: MIT (original schemas, unified builder, audit guards, and derived summaries; underlying SEC EDGAR filings are U.S. public domain).

---

## Single-Window Unification Guarantee (Zero Cross-File Conflicts)

All summary tables in this release — `sp500-full-5y-summary.csv`, `sp500-full-5y-summary.parquet`, `sp500-151-flagship-summary.csv`, `latest-top50-summary.csv`, and `weightedshares-sp500-top50-dilution.xlsx` — are generated from **ONE canonical deterministic per-company builder** (`buildCanonicalSummaryRow` in `sp500-open-release.mjs`).

- **Canonical Window Rule**: Each company's chronologically sorted annual SEC `10-K` (`10-K` / `10-K/A`) ledger defines `start_fy`, `end_fy`, `window_span` (`FY{start_fy}-FY{end_fy}`), `fiscal_years_count` (typically `5` years), and `interval_count = end_fy - start_fy` (typically `4` intervals). Where early or late diluted shares are missing in XBRL (e.g., `GOOGL` FY2021, `BRK-B` FY2021), `diluted_start_fy`, `diluted_end_fy`, and `diluted_interval_count` are reported alongside `window_span`.
- **Cross-Artifact Parity Invariant**: For every ticker appearing in more than one of `{Top 50 XLSX/CSV, 151 Flagship CSV, Full 498 S&P 500 CSV/Parquet}`, `start_fy`, `end_fy`, `window_span`, `fiscal_years_count`, `interval_count`, `diluted_change_pct`, cumulative `buybacks_usd`, `rsu_tax_withholding_usd`, `sbc_usd`, `fcf_usd`, `true_fcf_usd`, `true_fcf_status`, and `ma_event_note` match **100% identically (`< 1e-9`)**.

---

## Coverage Summary

| Subset | Companies | Annual Rows | Notes |
| :--- | ---: | ---: | :--- |
| **Full S&P 500 USD `10-K` Universe** (`sp500-full-5y-summary.*`, `sp500-full-annual-ledger.*`) | **498** | **2,476** | All 498 CIK-deduplicated S&P 500 constituents with SEC `10-K` / `10-K/A` filings in `USD` (`494` `10-K` + `4` `10-K/A`; `417` Standard FCF + `81` Balance-Sheet Financials/REITs). Two recent spin-offs (`HONA`, `VYLR`) have zero annual `10-K` filings in SEC EDGAR CompanyFacts. |
| **GICS Sector Medians** (`sp500-gics-sector-medians.csv`) | **11 sectors** | — | All 11 GICS sectors with constituent counts, clean-CAGR counts, and explicit `N/A` exclusion of `Financials` (`53` balance-sheet financials) and `Real Estate` (`28` REITs) from industrial FCF / True FCF medians. |
| **WeightedShares 151 Flagship Subset** (`sp500-151-flagship-summary.csv`) | **142 / 151** | — | Covers every flagship ticker present in `datasets/sp500-dilution-audit/` (`130` S&P 500 + `12` non-S&P 500 USD `10-K` flagship issuers: `SNOW`, `NET`, `TEAM`, `SHOP`, `MSTR`, `RBLX`, `DUOL`, `TTD`, `ZS`, `SNAP`, `SOFI`, `AFRM`, flagged `is_sp500=false`). Nine non-S&P 500 / non-NDX 100 mid-cap flagship tickers (`MDB`, `HUBS`, `DOCU`, `U`, `PINS`, `CROX`, `RIVN`, `NTRA`, `RKLB`) are absent from the offline `sp500-dilution-audit` source and never fabricated. |
| **Top 50 Live Workbook** (`weightedshares-sp500-top50-dilution.xlsx`, `latest-top50-summary.csv`, `annual-ledger-top50.csv`) | **50** | **250** | `43` Standard FCF (including `5` capital-light networks: `V`, `MA`, `SPGI`, `ICE`, `MCO`) + `7` Balance-Sheet Financials/REITs (`JPM`, `BAC`, `WFC`, `GS`, `BRK-B`, `AMT`, `PLD`); **1,121 live OOXML Excel formulas** across 3 tabs. |

---

## Included Files

| File | Format | Contents |
| :--- | :--- | :--- |
| `sp500-full-5y-summary.csv` | RFC-4180 CSV | 498 S&P 500 USD `10-K` per-company canonical summaries (43 columns) |
| `sp500-full-5y-summary.parquet` | Apache Parquet (Snappy) | Typed Arrow/Parquet mirror of `sp500-full-5y-summary.csv` (`N/A` -> `null`, `< 1e-9` parity) |
| `sp500-gics-sector-medians.csv` | RFC-4180 CSV | All 11 GICS sector medians; `Financials` & `Real Estate` industrial FCF medians explicitly `N/A` |
| `sp500-full-annual-ledger.csv` | RFC-4180 CSV | 2,476 multi-year annual SEC `10-K` ledger rows with CIK, accession, XBRL tags, EDGAR URLs, and M&A/anti-dilutive flags |
| `sp500-full-annual-ledger.parquet` | Apache Parquet (Snappy) | Typed Arrow/Parquet mirror of `sp500-full-annual-ledger.csv` (`N/A` -> `null`, `< 1e-9` parity) |
| `sp500-151-flagship-summary.csv` | RFC-4180 CSV | 142 covered WeightedShares flagship tickers (`130` S&P 500 + `12` non-S&P 500 USD `10-K`), unified schema |
| `latest-top50-summary.csv` | RFC-4180 CSV | Top 50 workbook roster in exact unified canonical summary schema |
| `annual-ledger-top50.csv` | RFC-4180 CSV | Top 50 annual SEC `10-K` ledger (250 rows) in exact unified annual ledger schema |
| `weightedshares-sp500-top50-dilution.xlsx` | OOXML `.xlsx` | 3-tab workbook (`Summary_5Y_Top50`, `Annual_SEC_Audit_Trail`, `Custom_Ticker_Calculator`) with **1,121 live Excel formulas** |
| `summary-5y-top50.csv`, `annual-sec-audit-trail.csv`, `custom-ticker-calculator.csv` | Formula CSV | Single-tab Google Sheets formula-preserving companion exports synced 1:1 with the `.xlsx` |
| `sp500-open-release.mjs` | Browser-safe ESM | Zero-dependency canonical builder & workbook exporter module |
| `build-sp500-open-release.mjs` | Node CLI | Deterministic CSV & `.xlsx` generator reading `datasets/sp500-dilution-audit/` |
| `export-parquet.py` | Python CLI | Deterministic Snappy Parquet exporter & `pyarrow`/`duckdb` round-trip parity verifier |

---

## Quick Start (Python / DuckDB / pandas / Excel / Google Sheets)

### DuckDB (SQL over Parquet)
```sql
SELECT ticker, gics_sector, window_span, ROUND(diluted_change_pct, 2) AS dil_chg_pct,
       buybacks_usd / 1e9 AS buybacks_b, sbc_usd / 1e9 AS sbc_b, true_fcf_status
FROM read_parquet('sp500-full-5y-summary.parquet')
WHERE true_fcf_status = 'STANDARD_FCF'
ORDER BY diluted_change_pct ASC
LIMIT 15;
```

### Python (`pyarrow` / `pandas`)
```python
import pandas as pd

summary = pd.read_parquet("sp500-full-5y-summary.parquet")
ledger = pd.read_parquet("sp500-full-annual-ledger.parquet")
assert summary.loc[summary["true_fcf_status"] == "EXCLUDED_FINANCIAL_OR_REIT", "true_fcf_usd"].isna().all()
```

### Google Sheets & Microsoft Excel
1. **Full Multi-Tab Workbook**: Upload `weightedshares-sp500-top50-dilution.xlsx` into Google Sheets (**File -> Import -> Upload -> Replace spreadsheet**) or double-click in Microsoft Excel / LibreOffice Calc. All 3 tabs and all 1,121 live formulas + cached values open cleanly.
2. **Single CSV Tab**: Upload `summary-5y-top50.csv`, `annual-sec-audit-trail.csv`, or `custom-ticker-calculator.csv` with **Convert text to numbers, dates, and formulas: On**.

### Deterministic Rebuild
```bash
node datasets/finance-link-magnet-sheets/weightedshares-sp500-dilution-workbook/build-sp500-open-release.mjs
python3 datasets/finance-link-magnet-sheets/weightedshares-sp500-dilution-workbook/export-parquet.py
```

---

## The 7 Hard SEC Accounting Iron Laws Enforced

1. **Cover-Page vs. Diluted Separation**: Point-in-time `cover_shares` (`dei:EntityCommonStockSharesOutstanding`) and period-average `weighted_avg_diluted_shares` (`us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding`) always occupy separate columns and are never substituted for each other.
2. **Never Sum Buybacks + RSU Tax Withholding**: `buybacks_usd` and `rsu_tax_withholding_usd` remain strictly separated. Issuers such as `MSFT` that fold employee RSU tax settlements into common stock repurchases are explicitly flagged `rsu_tax_folded_in_repurchases`.
3. **Zero Implied Average Buyback Price**: `buybacks_usd / repurchased_shares` is never computed due to cash-flow settlement-date vs. trade-date program scope mismatches across SEC filings (e.g., `LOW`).
4. **Strict USD Domestic `10-K` Hygiene**: Only verified `USD` `10-K` / `10-K/A` filings enter the dataset; non-USD currencies (`EUR`, `DKK`, `TWD`, `CNY`) are never coerced into `*_usd` columns.
5. **Multi-Class Economic Equivalence**: Unequal economic share classes are never naively summed; `BRK-B` preserves `1 Class A = 1,500 Class B` economic equivalence and multi-class structures (`GOOGL`, `META`, `V`, `MA`, `PLTR`, etc.) are explicitly labeled.
6. **Financials & REITs Guardrail vs. Capital-Light Networks**: Banks, investment banks, insurers, brokerages, and REITs (`JPM`, `BAC`, `WFC`, `GS`, `BRK-B`, `AMT`, `PLD`, etc.) output `N/A` in CSV/Excel and `null` in Parquet for `fcf_usd` and `true_fcf_usd` (`true_fcf_status = EXCLUDED_FINANCIAL_OR_REIT`), and `Financials` / `Real Estate` are excluded from industrial FCF/True FCF sector medians (`N/A`). Capital-light financial networks/exchanges/ratings (`V`, `MA`, `SPGI`, `MCO`, `MSCI`, `ICE`, `CME`, etc.) remain on `STANDARD_FCF`.
7. **Anti-Dilutive Flips & M&A Attribution**: Net-loss `Basic === Diluted` and profitability-inflection flips (`CRWD`, `NET`, `RBLX`, `DASH`, `OKTA`, etc.) are flagged via `has_antidilutive_eps_flip` / `antidilutive_eps_flip`, and major stock-for-stock M&A jumps (`AMD/Xilinx`, `SPGI/IHS Markit`, `AVGO/VMware`, `OKTA/Auth0`, `COF/Discover`, `CRM/Slack`, `XOM/Pioneer`, `SNPS/Ansys`, `O/VEREIT`, `VICI/MGP`, `TKO/UFC-WWE`, etc.; plus `U/ironSource` documented in the offline exclusion note) are explicitly attributed in `ma_event_note`.

> **Factual Research Notice**: Cash buybacks and non-cash GAAP SBC are presented side by side as capital-allocation context alongside actual diluted share-count movement. Buyback dollars do not directly cause exact share-count reductions, nor does GAAP SBC equal exact share dilution. This release contains strictly factual historical SEC filing data and is **not** investment advice, an equity rating, a valuation forecast, or a trading recommendation.
