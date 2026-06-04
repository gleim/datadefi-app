# DataDeFi CCXT public reference

Self-contained developer package for the **CCXT-compatible consumer sink** on [exchange.datadefi.ai](https://exchange.datadefi.ai). Use this directory (or clone it as a standalone repo) to integrate markets, tickers, order books, and OHLCV into bots, dashboards, and agent runtimes.

**Not the x402 paywall.** Genomic micropayments and MCP tools live on [x402.datadefi.ai](https://x402.datadefi.ai). Paid client flows are documented in the [DataDeFi x402 integration guide](https://github.com/gleim/csai/blob/main/services/datadefi-x402-gateway/docs/INTEGRATION.md). The CCXT surface under `/api/ccxt/*` is **public** (no 402) on the exchange API.

Source of truth in the private monorepo: `csai/services/datadefi-x402-mcp-safe/public/`. See [SECURITY.md](./SECURITY.md) before publishing this repo.

## Quick start

```bash
# Validate live feed (recommended first step)
python3 scripts/validate_ccxt_sink.py

# Or open the zero-install demo
open webapp/index.html   # macOS; or double-click in a browser
```

```bash
# Python (CCXT class)
pip install -r python/requirements.txt
python3 python/examples/basic.py

# Node (thin fetch wrapper)
node js/examples/basic.js
```

## Directory tour

| Path | Purpose |
|------|---------|
| [`docs/datadefi_ccxt.md`](docs/datadefi_ccxt.md) | Canonical model: LRB instruments vs synthetic market layer |
| [`docs/INTEGRATION.md`](docs/INTEGRATION.md) | Step-by-step sink integration (env, auth, CORS, production) |
| [`docs/INTERFACE.md`](docs/INTERFACE.md) | Every endpoint, parameter, response shape, errors |
| [`python/day1_ccxt.py`](python/day1_ccxt.py) | Reference CCXT exchange stub (vendored from `micro/services/`) |
| [`js/datadefi_ccxt.js`](js/datadefi_ccxt.js) | Equivalent thin wrapper for Node / browser (with `fetch`) |
| [`webapp/index.html`](webapp/index.html) | Rapid-start browser demo (markets, ticker, book, OHLCV, validate) |
| [`scripts/validate_ccxt_sink.*`](scripts/) | Troubleshooting validators (Python / shell / TypeScript) |
| [`marketing/`](marketing/) | Partner-ready overview, benefits, one-pager |

## Configuration

| Variable | Default | Role |
|----------|---------|------|
| `DATADEFI_API_BASE_URL` | `https://exchange.datadefi.ai` | Exchange origin (Python `day1_ccxt`) |
| `DATADEFI_CCXT_BASE_URL` | `{origin}/api/ccxt` | Full CCXT prefix (validators / JS client) |
| `DATADEFI_API_KEY` | *(empty)* | Optional; public CCXT does not require a key today |
| `DATADEFI_CCXT_SYMBOL` | `CVAR/USD` | Probe symbol for examples / validation |

## Symbol rules

- **Allowed:** Instruments returned by `GET /api/ccxt/markets` (base spots `GVAR/USD`, `BRCA/USD`, `NEURO/USD` plus LRB indices such as `CVAR/USD`, `EQTL/USD`, …).
- **New LRB indices:** Adding instruments via `lrb_assets.json` on the exchange is expected; consumers should refresh markets, not hardcode.
- **Forbidden pattern:** 1:1 replication of external exchange symbols (e.g. `BTC/USD`) as if they were native genomic instruments. Validators flag these.

## Caching

Responses use `Cache-Control: no-cache` on the exchange. Consumers may cache markets for **1–5 minutes** locally; refresh tickers/order books more frequently for UX.

## Related surfaces

| Surface | URL |
|---------|-----|
| CCXT REST (this package) | `https://exchange.datadefi.ai/api/ccxt/*` |
| Dynamic micropay hints | `https://exchange.datadefi.ai/api/pricing/suggested-micropay` |
| x402 gateway + MCP | `https://x402.datadefi.ai` |
| API docs | `https://exchange.datadefi.ai/docs` |

## License

[MIT](LICENSE) — reference code in `python/` and `js/` is intended for vendoring into your project.
