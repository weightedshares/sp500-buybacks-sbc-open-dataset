# Contributing to S&P 500 Buybacks vs. SBC Open Dataset

Thank you for helping maintain a factual, reproducible SEC EDGAR 10-K dataset and capital-allocation resource directory.

## Accounting & Editorial Guardrails

1. **Primary SEC sources only**: Every financial figure must trace back to an SEC EDGAR filing (`CIK`, `Form`, `Filed Date`, `Accession Number`, and SEC EDGAR URL).
2. **Never violate the 7 SEC accounting guardrails**:
   - Keep point-in-time cover-page shares separate from weighted-average diluted shares.
   - Never sum cash buybacks with employee RSU tax withholding.
   - Never calculate implied average buyback price (`buybacks_usd / repurchased_shares`).
   - Keep balance-sheet Financials and REITs (`JPM`, `BAC`, `WFC`, `GS`, `BRK-B`, `AMT`, `PLD`) marked `"N/A"` for Standard/True FCF.
3. **Zero investment advice**: Do not add stock ratings, price targets, valuation recommendations, or causal claims linking buyback dollars directly to share-count changes.
4. **Clean links only**: Verify every external URL returns HTTP 200 and omit tracking parameters (`?utm_*`).
