-- DuckDB SQL analytics over the 498-constituent S&P 500 SEC 10-K Parquet & CSV release.
-- Run locally:
--   duckdb -c ".read examples/query_duckdb.sql"

-- 1. Top 15 S&P 500 Net Share Cannibals (Parquet, 4-interval window)
SELECT
  ticker,
  company_name,
  gics_sector,
  window_span,
  ROUND(diluted_change_pct, 2) AS diluted_chg_pct,
  ROUND(buybacks_usd / 1e9, 2) AS buybacks_busd,
  ROUND(sbc_usd / 1e9, 2) AS sbc_busd,
  ROUND(true_fcf_usd / 1e9, 2) AS true_fcf_busd,
  true_fcf_status
FROM read_parquet('data/sp500-full-5y-summary.parquet')
WHERE diluted_interval_count >= 4
  AND diluted_change_pct IS NOT NULL
ORDER BY diluted_change_pct ASC
LIMIT 15;

-- 2. All 11 GICS Sector Medians (Financials & Real Estate explicitly excluded from industrial FCF)
SELECT
  gics_sector,
  constituent_count,
  ROUND(CAST(median_diluted_change_pct AS DOUBLE), 2) AS med_dil_chg_pct,
  ROUND(CAST(median_buyback_to_sbc_ratio AS DOUBLE), 2) AS med_buybacks_sbc_x,
  industrial_fcf_median_status,
  median_true_fcf_usd
FROM read_csv_auto('data/sp500-gics-sector-medians.csv', nullstr='N/A')
ORDER BY med_dil_chg_pct ASC;

-- 3. Full 2,476-row Annual SEC 10-K Audit Trail Lookup (Parquet, e.g., AMD with Xilinx M&A note)
SELECT
  fiscal_year,
  filed_date,
  accession_number,
  ROUND(cover_shares / 1e6, 2) AS cover_shares_m,
  ROUND(weighted_avg_diluted_shares / 1e6, 2) AS diluted_shares_m,
  ROUND(sbc_usd / 1e6, 1) AS sbc_musd,
  ROUND(buybacks_usd / 1e6, 1) AS buybacks_musd,
  ROUND(rsu_tax_withholding_usd / 1e6, 1) AS rsu_tax_musd,
  ROUND(true_fcf_usd / 1e6, 1) AS true_fcf_musd,
  ma_event_note
FROM read_parquet('data/sp500-full-annual-ledger.parquet')
WHERE ticker = 'AMD'
ORDER BY fiscal_year ASC;
