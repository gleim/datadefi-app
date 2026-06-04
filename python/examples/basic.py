#!/usr/bin/env python3
"""Minimal CCXT sink example — markets + ticker for one LRB symbol."""

import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import ccxt  # noqa: E402
from day1_ccxt import day1  # noqa: E402

BASE = os.getenv("DATADEFI_API_BASE_URL", "https://exchange.datadefi.ai").rstrip("/")
SYMBOL = os.getenv("DATADEFI_CCXT_SYMBOL", "CVAR/USD")


def main() -> None:
    ex = day1({"apiKey": os.getenv("DATADEFI_API_KEY") or os.getenv("DAY1_API_KEY")})
    print(f"Exchange id={ex.id} public API={ex.urls['api']['public']}")
    markets = ex.fetch_markets()
    symbols = sorted({m["symbol"] for m in markets})
    print(f"Markets: {len(symbols)} symbols (first 8): {symbols[:8]}")
    if SYMBOL not in symbols:
        print(f"WARN: {SYMBOL} not in market list; using first symbol")
        sym = symbols[0] if symbols else SYMBOL
    else:
        sym = SYMBOL
    ticker = ex.fetch_ticker(sym)
    print(f"Ticker {sym}: last={ticker.get('last')} bid={ticker.get('bid')} ask={ticker.get('ask')}")
    book = ex.fetch_order_book(sym, limit=5)
    print(f"Order book: {len(book.get('bids', []))} bids, {len(book.get('asks', []))} asks")
    print("OK — CCXT sink reachable at", BASE)


if __name__ == "__main__":
    main()
