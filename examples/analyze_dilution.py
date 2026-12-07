#!/usr/bin/env python3
"""
Reproduce the S&P 500 Top 50 Buybacks vs. SBC & True FCF leaderboards
directly from data/latest-top50-summary.csv (or live GitHub Raw CSV).

Works with Python 3 standard library (no third-party packages required).

Usage:
    python3 examples/analyze_dilution.py
"""

import csv
import urllib.request
from pathlib import Path

RAW_URL = (
    "https://raw.githubusercontent.com/weightedshares/"
    "sp500-buybacks-sbc-open-dataset/main/data/latest-top50-summary.csv"
)
LOCAL_PATH = Path(__file__).resolve().parent.parent / "data" / "latest-top50-summary.csv"


def load_rows():
    if LOCAL_PATH.exists():
        with LOCAL_PATH.open("r", encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))
    with urllib.request.urlopen(RAW_URL, timeout=15) as resp:
        return list(csv.DictReader(resp.read().decode("utf-8").splitlines()))


def to_float(val):
    if val is None or val == "" or val == "N/A":
        return None
    return float(val)


def fmt_b(val):
    num = to_float(val)
    return f"${num / 1e3:5.1f}B" if num is not None else "   N/A"


def main():
    rows = load_rows()
    standard_rows = [r for r in rows if r["fcf_applicability"] == "Standard"]
    fin_reit_rows = [r for r in rows if r["fcf_applicability"] == "Financial/REIT"]

    print(
        f"Loaded {len(rows)} audited S&P 500 USD 10-K issuers "
        f"({len(standard_rows)} Standard FCF, {len(fin_reit_rows)} Financial/REIT with True FCF = N/A)"
    )

    with_change = [r for r in rows if to_float(r["net_diluted_share_change_pct"]) is not None]
    by_change = sorted(with_change, key=lambda r: float(r["net_diluted_share_change_pct"]))

    print("\n--- Top 5 Net Share Cannibals (5Y Diluted Share Reduction) ---")
    for r in by_change[:5]:
        print(
            f"  {r['ticker']:<6} {float(r['net_diluted_share_change_pct']):>+6.2f}% | "
            f"Buybacks {fmt_b(r['cash_buybacks_5y_musd'])} | "
            f"SBC {fmt_b(r['gaap_sbc_5y_musd'])} | "
            f"True FCF: {fmt_b(r['true_fcf_5y_musd'])} | Flags: {r['audit_flags']}"
        )

    print("\n--- Highest SBC % of Standard FCF (Standard FCF Issuers Only) ---")
    sbc_heavy = [r for r in standard_rows if to_float(r["sbc_pct_standard_fcf"]) is not None]
    sbc_heavy.sort(key=lambda r: float(r["sbc_pct_standard_fcf"]), reverse=True)
    for r in sbc_heavy[:5]:
        print(
            f"  {r['ticker']:<6} SBC/FCF {float(r['sbc_pct_standard_fcf']):>6.1f}% | "
            f"SBC {fmt_b(r['gaap_sbc_5y_musd'])} | "
            f"Std FCF {fmt_b(r['standard_fcf_5y_musd'])} | "
            f"True FCF {fmt_b(r['true_fcf_5y_musd'])}"
        )


if __name__ == "__main__":
    main()
