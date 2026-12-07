# WeightedShares S&P 500 Top 50 Tech & Core Blue-Chip 5-Year SEC Dilution Workbook (`v1.0.0`)

Audited 5-year **Buybacks vs. Stock-Based Compensation (SBC), Cover-Page vs. Diluted Share Count, and True FCF (`FCF - SBC`)** workbook sourced 100% verbatim from SEC EDGAR 10-K XBRL filings via `datasets/sp500-dilution-audit/`.

- **Live Screener & Company Pages**: https://weightedshares.com
- **SEC Accounting Methodology**: https://weightedshares.com/methodology
- **Scope**: 50 verified S&P 500 USD `10-K` issuers (`250` fiscal-year rows):
  - **21** Mega-Cap & Core Tech / Cloud / Semis / Comm Services (`AAPL`, `MSFT`, `NVDA`, `GOOGL`, `AMZN`, `META`, `AVGO`, `ORCL`, `CRM`, `ADBE`, `INTU`, `NOW`, `PLTR`, `CRWD`, `PANW`, `AMD`, `QCOM`, `TXN`, `CSCO`, `NFLX`, `UBER`)
  - **5** Capital-Light Financial Networks / Exchanges / Ratings kept on **Standard FCF** (`V`, `MA`, `SPGI`, `ICE`, `MCO`)
  - **7** Balance-Sheet Financials & REITs suppressed to **`"N/A"`** for True FCF (`JPM`, `BAC`, `WFC`, `GS`, `BRK-B`, `AMT`, `PLD`)
  - **17** Core Blue-Chip Healthcare, Consumer, Industrials, Materials & Energy (`LLY`, `JNJ`, `UNH`, `ABBV`, `PG`, `KO`, `PEP`, `COST`, `WMT`, `HD`, `MCD`, `CAT`, `HON`, `GE`, `LIN`, `EOG`, `SLB`)

---

## 1-Click Import into Google Sheets or Microsoft Excel

### Google Sheets (Recommended — Full Multi-Tab Workbook)
1. Download `weightedshares-sp500-top50-dilution.xlsx`.
2. Open Google Sheets (`sheets.new`) and click **File → Import → Upload**.
3. Drop `weightedshares-sp500-top50-dilution.xlsx`, select **Replace spreadsheet**, and click **Import data**.
4. All 3 tabs (`Summary_5Y_Top50`, `Annual_SEC_Audit_Trail`, `Custom_Ticker_Calculator`) open with live formulas, number formatting, and frozen headers intact.

### Google Sheets (Single CSV Tab)
- Import `summary-5y-top50.csv`, `annual-sec-audit-trail.csv`, or `custom-ticker-calculator.csv` via **File → Import → Upload** (Separator type: Comma; Convert text to numbers, dates, and formulas: **On**). All formulas are self-contained per sheet so individual CSVs evaluate with zero `#REF!` errors.

### Microsoft Excel & LibreOffice Calc
- Double-click `weightedshares-sp500-top50-dilution.xlsx` directly. Both live `<f>` formulas and exact pre-computed `<v>` cached values are embedded in every formula cell.

---

## Included Files & Tab Definitions

| File | Workbook Tab | Contents |
| :--- | :--- | :--- |
| `weightedshares-sp500-top50-dilution.xlsx` | All 3 tabs | Complete multi-sheet OOXML workbook with live formulas, cached values, styles, and frozen headers |
| `summary-5y-top50.csv` | `Summary_5Y_Top50` | Top 50 5-year summary with live formulas for Net Diluted Share Change (%), True FCF (`=IF(E4="Financial/REIT","N/A",...)`), SBC % Revenue, SBC % Standard FCF, True FCF Margin (%), Buybacks/SBC (x), plus bottom Top 50 summary stats row |
| `annual-sec-audit-trail.csv` | `Annual_SEC_Audit_Trail` | All 250 annual SEC 10-K rows with CIK, Form, Filed Date, Accession Number, SEC EDGAR URL, separated Cover vs. Diluted shares, separated Buybacks vs. RSU Tax Withholding, and live annual Standard/True FCF formulas |
| `custom-ticker-calculator.csv` | `Custom_Ticker_Calculator` | Editable 1-company calculator pre-seeded with real `AAPL` FY2022–FY2026 SEC 10-K data, featuring an editable `"Standard"` / `"Financial/REIT"` switch (`B5`) that dynamically toggles True FCF outputs to `"N/A"` |

---

## The 7 SEC Accounting Guardrails Enforced

1. **Cover-Page Shares Strictly Separate from Weighted-Average Diluted Shares**: Point-in-time cover-page share counts (`dei:EntityCommonStockSharesOutstanding`) and period-average EPS denominators (`us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding`) always occupy separate columns and are never substituted for each other.
2. **Full SEC EDGAR Traceability**: Every annual row records its exact `CIK`, `Form`, `Filed Date`, `Accession Number`, and clickable `https://www.sec.gov/Archives/edgar/data/...` filing index URL.
3. **Never Sum Cash Buybacks + RSU Tax Withholding**: `Cash Buybacks ($M)` and `RSU Tax Withholding ($M)` are kept strictly separate. Issuers such as `MSFT` that fold employee RSU tax settlements into common stock repurchases are explicitly flagged `rsu_tax_folded_in_repurchases`.
4. **Never Compute Implied Average Buyback Price**: `buybacks_usd / repurchased_shares` is omitted because cash-flow settlement timing and share-program trade-date scopes do not align across SEC filings.
5. **USD-Only & Transparent Anomaly Flags**: All 50 companies are verified USD `10-K` filers. Split/M&A cover-share discontinuities (`NVDA`, `AVGO`, `NOW`, `NFLX`, `WMT`), anti-dilutive net-loss EPS flips (`CRWD`, `PLTR`, `PANW`, `AMZN`, `UBER`, `GE`), and multi-class equity structures (`BRK-B` 1 Class A = 1,500 Class B, `GOOGL`, `META`, `V`, `MA`, `PLTR`) are flagged transparently rather than hidden.
6. **Financial/REIT `N/A` Discipline vs. Capital-Light Networks**: Balance-sheet financials and REITs (`JPM`, `BAC`, `WFC`, `GS`, `BRK-B`, `AMT`, `PLD`) evaluate to `"N/A"` for Standard FCF, True FCF, SBC % of FCF, and True FCF Margin via live `=IF(E{r}="Financial/REIT","N/A",...)` formulas, while capital-light networks/exchanges/ratings (`V`, `MA`, `SPGI`, `ICE`, `MCO`) remain on Standard FCF.
7. **Factual Non-Advisory Framing**: Cash buybacks and non-cash GAAP SBC are presented side by side as capital-allocation context alongside actual diluted share-count movement. Buyback dollars do not directly cause exact share-count reductions, nor does GAAP SBC equal exact share dilution. This workbook contains historical SEC filing data only and is **not** investment advice, a stock rating, a price target, or a buy/sell recommendation.
