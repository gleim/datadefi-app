#!/usr/bin/env python3
"""
Validate the DataDeFi CCXT public sink (exchange-api /api/ccxt/*).

Exercises markets, ticker, orderbook, ohlcv; enforces symbol allowlist from live markets;
rejects external replica symbols (e.g. BTC/USD). Exit 1 on failure.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

DEFAULT_ORIGIN = "https://exchange.datadefi.ai"
FORBIDDEN_EXTERNAL = {"BTC/USD", "ETH/USD", "SOL/USD", "AAPL/USD"}
PROBE_SYMBOL = os.getenv("DATADEFI_CCXT_SYMBOL", "CVAR/USD")


def origin() -> str:
    raw = (
        os.getenv("DATADEFI_CCXT_BASE_URL")
        or os.getenv("DATADEFI_API_BASE_URL")
        or os.getenv("DAY1_BASE_URL")
        or DEFAULT_ORIGIN
    ).strip().rstrip("/")
    if raw.endswith("/api/ccxt"):
        return raw[: -len("/api/ccxt")]
    return raw


def ccxt_url(path: str, params: dict[str, str | int] | None = None) -> str:
    base = f"{origin()}/api/ccxt{path}"
    if not params:
        return base
    return f"{base}?{urllib.parse.urlencode(params)}"


def fetch_json(url: str) -> Any:
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.loads(res.read().decode())


def ok(msg: str) -> None:
    print(f"  ✓ {msg}")


def fail(msg: str) -> None:
    print(f"  ✗ {msg}", file=sys.stderr)


def main() -> int:
    print("DataDeFi CCXT sink validation")
    print(f"  Origin: {origin()}")
    print(f"  Probe:  {PROBE_SYMBOL}")

    errors = 0

    try:
        markets = fetch_json(ccxt_url("/markets"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
        fail(f"GET /api/ccxt/markets — {e}")
        return 1

    if not isinstance(markets, list) or len(markets) < 3:
        fail(f"markets: expected list len>=3, got {type(markets).__name__}")
        errors += 1
    else:
        ok(f"markets — {len(markets)} instruments")
        symbols = {m.get("symbol") for m in markets if isinstance(m, dict) and m.get("symbol")}
        if PROBE_SYMBOL not in symbols:
            fail(f"probe symbol {PROBE_SYMBOL} not in market catalog")
            errors += 1
        else:
            ok(f"probe symbol {PROBE_SYMBOL} in allowlist")
        for bad in FORBIDDEN_EXTERNAL:
            if bad in symbols:
                fail(f"forbidden external replica symbol present: {bad}")
                errors += 1
        if not errors:
            ok("no 1:1 external replica symbols in catalog")

        sym = PROBE_SYMBOL if PROBE_SYMBOL in symbols else sorted(symbols)[0]

        for path, params, label in [
            ("/ticker", {"symbol": sym}, "ticker"),
            ("/orderbook", {"symbol": sym, "limit": 10}, "orderbook"),
            ("/ohlcv", {"symbol": sym, "timeframe": "1d", "limit": 5}, "ohlcv"),
        ]:
            try:
                data = fetch_json(ccxt_url(path, params))
            except Exception as e:
                fail(f"GET {path} — {e}")
                errors += 1
                continue
            if path == "/ticker":
                if not isinstance(data, dict) or data.get("symbol") != sym:
                    fail("ticker shape invalid")
                    errors += 1
                else:
                    ok(f"ticker — last={data.get('last')}")
            elif path == "/orderbook":
                if not isinstance(data, dict) or "bids" not in data or "asks" not in data:
                    fail("orderbook shape invalid")
                    errors += 1
                else:
                    ok(f"orderbook — {len(data['bids'])} bids, {len(data['asks'])} asks")
            else:
                if not isinstance(data, list) or len(data) < 1:
                    fail("ohlcv empty or invalid")
                    errors += 1
                else:
                    ok(f"ohlcv — {len(data)} candles")

        # Negative: external symbol must not be silently accepted as valid LRB
        try:
            ext = fetch_json(ccxt_url("/ticker", {"symbol": "BTC/USD"}))
            if isinstance(ext, dict) and ext.get("info", {}).get("market_type") == "genomic_data":
                fail("BTC/USD returned genomic_data ticker — possible 1:1 external replication")
                errors += 1
            else:
                ok("BTC/USD does not masquerade as catalog LRB (fallback or distinct shape)")
        except Exception:
            ok("BTC/USD request failed or rejected (acceptable)")

    print()
    if errors:
        print(f"FAILED — {errors} check(s)")
        return 1
    print("PASSED — CCXT sink ready for consumer integration")
    return 0


if __name__ == "__main__":
    sys.exit(main())
