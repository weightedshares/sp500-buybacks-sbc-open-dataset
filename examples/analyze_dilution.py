#!/usr/bin/env python3
"""
Reproduce the Full 498-Constituent S&P 500 Buybacks vs. SBC & True FCF leaderboards
directly from data/sp500-full-5y-summary.csv (or live GitHub Raw CSV).

Works with Python 3 standard library (no third-party packages required).

Usage:
    python3 examples/analyze_dilution.py
"""

import csv
import urllib.request
from pathlib import Path

RAW_URL = (
    "https://raw.githubusercontent.com/weightedshares/"
    "sp500-buybacks-sbc-open-dataset/main/data/sp500-full-5y-summary.csv"
)
LOCAL_PATH = Path(__file__).resolve().parent.parent / "data" / "sp500-full-5y-summary.csv"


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
    return f"${num / 1e9:5.1f}B" if num is not None else "   N/A"


def main():
    rows = load_rows()
    standard_rows = [r for r in rows if r["true_fcf_status"] == "STANDARD_FCF"]
    fin_reit_rows = [r for r in rows if r["true_fcf_status"] == "EXCLUDED_FINANCIAL_OR_REIT"]

    print(
        f"Loaded {len(rows)} audited S&P 500 USD 10-K issuers "
        f"({len(standard_rows)} Standard FCF, {len(fin_reit_rows)} Financial/REIT with True FCF = N/A)"
    )

    comparable = [
        r for r in rows
        if to_float(r["diluted_change_pct"]) is not None and (to_float(r["diluted_interval_count"]) or 0) >= 4
    ]
    by_change = sorted(comparable, key=lambda r: float(r["diluted_change_pct"]))

    print("\n--- Top 5 S&P 500 Net Share Cannibals (4-Interval SEC 10-K Window) ---")
    for r in by_change[:5]:
        print(
            f"  {r['ticker']:<6} {r['window_span']:<13} {float(r['diluted_change_pct']):>+6.1f}% | "
            f"Buybacks {fmt_b(r['buybacks_usd'])} | "
            f"SBC {fmt_b(r['sbc_usd'])} | "
            f"True FCF: {fmt_b(r['true_fcf_usd'])} | Flags: {r['audit_flags']}"
        )

    print("\n--- Highest SBC % of Standard FCF (Standard FCF Issuers >= $1B FCF) ---")
    sbc_heavy = [
        r for r in standard_rows
        if to_float(r["sbc_pct_fcf"]) is not None and (to_float(r["fcf_usd"]) or 0) >= 1e9
    ]
    sbc_heavy.sort(key=lambda r: float(r["sbc_pct_fcf"]), reverse=True)
    for r in sbc_heavy[:5]:
        print(
            f"  {r['ticker']:<6} SBC/FCF {float(r['sbc_pct_fcf']):>6.1f}% | "
            f"SBC {fmt_b(r['sbc_usd'])} | "
            f"Std FCF {fmt_b(r['fcf_usd'])} | "
            f"True FCF {fmt_b(r['true_fcf_usd'])}"
        )


if __name__ == "__main__":
    main()
