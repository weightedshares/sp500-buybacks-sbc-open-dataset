-- DuckDB SQL analytics on the S&P 500 Buybacks vs. SBC open CSVs.
-- Run locally:
--   duckdb -c ".read examples/query_duckdb.sql"

-- 1. Top 10 Net Share Cannibals (5-year diluted share reduction)
SELECT
  ticker,
  company,
  gics_sector,
  CAST(net_diluted_share_change_pct AS DOUBLE) AS diluted_change_pct,
  CAST(cash_buybacks_5y_musd AS DOUBLE) AS buybacks_5y_musd,
  CAST(gaap_sbc_5y_musd AS DOUBLE) AS sbc_5y_musd,
  true_fcf_5y_musd,
  audit_flags
FROM read_csv_auto('data/latest-top50-summary.csv', nullstr='N/A')
WHERE net_diluted_share_change_pct IS NOT NULL
ORDER BY diluted_change_pct ASC
LIMIT 10;

-- 2. Sector-level SBC burden vs. True FCF (strictly excluding Financial/REIT rows)
SELECT
  gics_sector,
  COUNT(*) AS issuer_count,
  ROUND(SUM(CAST(revenue_5y_musd AS DOUBLE)) / 1000.0, 1) AS total_rev_5y_busd,
  ROUND(SUM(CAST(gaap_sbc_5y_musd AS DOUBLE)) / 1000.0, 1) AS total_sbc_5y_busd,
  ROUND(SUM(CAST(standard_fcf_5y_musd AS DOUBLE)) / 1000.0, 1) AS total_std_fcf_5y_busd,
  ROUND(SUM(CAST(true_fcf_5y_musd AS DOUBLE)) / 1000.0, 1) AS total_true_fcf_5y_busd,
  ROUND(
    100.0 * SUM(CAST(gaap_sbc_5y_musd AS DOUBLE)) / NULLIF(SUM(CAST(standard_fcf_5y_musd AS DOUBLE)), 0),
    2
  ) AS sbc_pct_of_std_fcf
FROM read_csv_auto('data/latest-top50-summary.csv', nullstr='N/A')
WHERE fcf_applicability = 'Standard'
GROUP BY gics_sector
ORDER BY sbc_pct_of_std_fcf DESC;

-- 3. Annual SEC 10-K audit trail lookup for a single issuer (e.g., AAPL)
SELECT
  fiscal_year,
  filed_date,
  accession_number,
  cover_page_shares_m,
  weighted_avg_diluted_shares_m,
  gaap_sbc_musd,
  cash_buybacks_musd,
  rsu_tax_withholding_musd,
  true_fcf_musd
FROM read_csv_auto('data/annual-sec-audit-trail.csv', nullstr='N/A')
WHERE ticker = 'AAPL'
ORDER BY fiscal_year ASC;
