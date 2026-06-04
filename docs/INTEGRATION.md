# CCXT sink integration guide

Integrate external consumers (agents, dashboards, research pipelines) against the **public** DataDeFi CCXT feed.

## 1. Choose a client

| Approach | When |
|----------|------|
| **Vendored `python/day1_ccxt.py` + ccxt** | Python bots already on CCXT |
| **`js/datadefi_ccxt.js`** | Node, edge workers, browser (with `fetch`) |
| **Raw `fetch` / `curl`** | Minimal deps; see [`INTERFACE.md`](INTERFACE.md) |
| **`webapp/index.html`** | Manual exploration, sales demos |

## 2. Base URL

Production default:

```text
https://exchange.datadefi.ai/api/ccxt
```

Override for staging:

```bash
export DATADEFI_API_BASE_URL=https://your-staging.exchange.example
# Python day1_ccxt uses origin only; CCXT path is appended automatically.

export DATADEFI_CCXT_BASE_URL=https://your-staging.exchange.example/api/ccxt
# Validators and JS client accept full CCXT prefix.
```

## 3. Authentication

Today `/api/ccxt/*` is **open** on the exchange API (see exchange `middleware.ts` public prefixes). Optional `DATADEFI_API_KEY` / `Authorization: Bearer` may be enabled in future — wire headers if you already pass a key:

```js
const client = new DataDeFiCcxtClient({ apiKey: process.env.DATADEFI_API_KEY });
```

**Do not** use `DATADEFI_SHARED_SECRET` or x402 bypass headers here — those are for internal gateway → exchange upstream only. Paid genomic routes use the [x402 integration guide](https://github.com/gleim/csai/blob/main/services/datadefi-x402-gateway/docs/INTEGRATION.md).

## 4. Bootstrap sequence

1. `GET /markets` → build allowed `symbol` set.
2. Pick a symbol from that set (e.g. `CVAR/USD`).
3. Poll `GET /ticker?symbol=…` for display.
4. `GET /orderbook?symbol=…&limit=…` for depth.
5. `GET /ohlcv?symbol=…&timeframe=1d&limit=100` for charts.

Run `python3 scripts/validate_ccxt_sink.py` after deploy or DNS changes.

## 5. Error handling

| HTTP | Meaning | Action |
|------|---------|--------|
| 200 | OK | Parse JSON per INTERFACE |
| 4xx | Bad params | Fix `symbol`, `timeframe`, `limit` |
| 5xx | Exchange fault | Retry with backoff; check exchange health |
| Network | Timeout / TLS | Verify `DATADEFI_API_BASE_URL`, corporate proxy |

CCXT Python may wrap HTTP errors as `ccxt.NetworkError` / `ExchangeError`.

## 6. CORS

Exchange CCXT routes return `Access-Control-Allow-Origin: *` for browser demos (`webapp/index.html`). For production browser apps, prefer a same-origin BFF if you need cookie auth later.

## 7. Production tips

- **Refresh markets** on a schedule; do not ship a static symbol list.
- **Attribute synthetic data** in UI copy (see [`datadefi_ccxt.md`](datadefi_ccxt.md)).
- **Rate limit** client-side (e.g. 1 req/s per symbol for tickers) to be a good neighbor.
- **Pair with x402** when you need ClinVar/gnomAD/etc. — CCXT alone does not return variant records.
- **Price display for paid tools:** call `GET /api/pricing/suggested-micropay?endpoint=ccxt/markets` on the exchange for dynamic hints.

## 8. Paid vs raw paths

| Path | Payment |
|------|---------|
| `/api/ccxt/*` | Free on exchange |
| `/api/clinvar`, `/v1/clinvar` (gateway), MCP | x402 micropay |

## 9. Troubleshooting

```bash
./scripts/validate_ccxt_sink.sh
npx tsx scripts/validate_ccxt_sink.ts
curl -fsS "$DATADEFI_API_BASE_URL/api/ccxt/markets" | jq 'length'
```

If markets load but ticker fails, check symbol spelling (must match `markets[].symbol` exactly, including `/USD`).

## 10. Vendoring this folder

Copy `public/` into your repo or publish `datadefi-app` as a standalone GitHub project. Keep `python/day1_ccxt.py` in sync when the microservice stub changes.
