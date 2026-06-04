# DataDeFi CCXT — canonical model

The DataDeFi **CCXT sink** exposes a familiar exchange-shaped API over genomic **data instruments**, not traditional crypto spot pairs. Understanding the two layers avoids misinterpreting prices and volumes.

## Layer 1 — LRB content (real instrument metadata)

**Long-Range Benchmark (LRB)** assets come from `lrb_assets.json` on the exchange API. Each entry includes:

- `symbol` (e.g. `CVAR/USD`, `EQTL/USD`)
- `asset_class`, `record_count`, compliance tags
- `pricing.base_price` — fundamental USD anchor for the instrument
- `metadata.source`, `reference_genome`, `license`

`GET /api/ccxt/markets` merges three **base** marketplace spots (`GVAR/USD`, `BRCA/USD`, `NEURO/USD`) with one CCXT market row per LRB asset. The `info` field distinguishes `source: "lrb_benchmark"` vs `source: "marketplace"`.

This layer is the **semantic truth** for what an instrument means (ClinVar pathogenicity, eQTL bundles, expression profiles, etc.).

## Layer 2 — Synthetic market microstructure

Ticker, order book, and OHLCV endpoints synthesize **tradable-looking** microstructure around LRB anchors:

| Endpoint | Behavior |
|----------|----------|
| **Ticker** | LRB: spread around `base_price`, variability scaled by `record_count`. Base symbols: derived from internal discovery/order-book fixtures. |
| **Order book** | Prefer live `orders` table aggregates when present; else LRB fallback ladders spaced from `base_price`. |
| **OHLCV** | Generated candles from a symbol-specific seed price and timeframe interval (demo / preview quality — not historical exchange tape). |

So: **markets** describe *what* is listed; **ticker/book/ohlcv** describe *how* it might look on a continuous market screen. Partner integrations should label synthetic fields in UX (see `info.market_type`: `lrb_genomic_data` vs `genomic_data`).

## Generation and pricing alignment

Micropayment hints for other routes use the same LRB anchors via `suggested-micropay` (`ccxt-derived` when the CCXT feed and LRB file agree). The x402 gateway and Discord bot refresh those prices at runtime — do not hardcode `$0.001` in clients.

## Consumer vs upstream genomic APIs

| Concern | CCXT sink (`/api/ccxt/*`) | Raw genomic APIs (`/api/clinvar`, …) |
|---------|---------------------------|--------------------------------------|
| Payment | Public on exchange | x402 on exchange; gateway proxy after pay |
| Shape | CCXT JSON | Repository-native JSON |
| Use case | Dashboards, bots, market screens | Variant / gene queries |

## Python reference

`python/day1_ccxt.py` subclasses `ccxt.Exchange` and sets:

```text
urls.api.public = {DATADEFI_API_BASE_URL}/api/ccxt
```

The microservice uses `fetch_ticker` / `fetch_order_book` against this origin. Vendoring the file keeps your sink aligned with production.

## What not to do

1. **Do not** mirror Binance/Coinbase symbol sets — validators and product policy disallow 1:1 external replicas.
2. **Do not** treat OHLCV as audited historical data without an explicit data contract upgrade.
3. **Do not** confuse this sink with **PERP** symbols (`CVAR-PERP/USD`, …) on the x402 gateway forwards catalog — those are a related but separate instrument namespace.

## Further reading

- [`INTERFACE.md`](INTERFACE.md) — HTTP details
- [`INTEGRATION.md`](INTEGRATION.md) — wiring a new consumer
- Exchange implementation: `csai/services/exchange-api/src/app/api/ccxt/`
