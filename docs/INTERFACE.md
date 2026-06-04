# CCXT HTTP interface

Base URL: `https://exchange.datadefi.ai/api/ccxt`  
All methods: **GET** (plus **OPTIONS** for CORS preflight).  
Response: `application/json` unless noted.

## `GET /markets`

List all tradable genomic instruments (CCXT market structure).

**Parameters:** none

**Response:** `Market[]`

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | e.g. `cvar_usd` |
| `symbol` | string | e.g. `CVAR/USD` |
| `base`, `quote` | string | |
| `active` | boolean | always `true` for listed |
| `type` | string | `spot` |
| `precision`, `limits` | object | CCXT-compatible |
| `info` | object | `description`, `asset_class`, `source`, `record_count`, `base_price`, … |

**Example:**

```bash
curl -sS 'https://exchange.datadefi.ai/api/ccxt/markets' | jq 'map(.symbol) | .[0:5]'
```

**Errors:** `500` if server cannot read LRB file (falls back to base markets only).

---

## `GET /ticker`

24h-style ticker for one symbol.

**Query parameters:**

| Param | Required | Default | Description |
|-------|----------|---------|-------------|
| `symbol` | no | `GVAR/USD` | Must match a `markets[].symbol` |

**Response:** `Ticker`

| Field | Type | Notes |
|-------|------|-------|
| `symbol` | string | Echo |
| `timestamp` | number | ms |
| `datetime` | string | ISO |
| `bid`, `ask`, `last` | number | |
| `high`, `low`, `open`, `close` | number | |
| `baseVolume`, `quoteVolume` | number | |
| `info` | object | `market_type`: `lrb_genomic_data` or `genomic_data` |

**Example:**

```bash
curl -sS 'https://exchange.datadefi.ai/api/ccxt/ticker?symbol=CVAR/USD' | jq '{symbol, last, bid, ask, info}'
```

---

## `GET /orderbook`

L2 order book (aggregated price levels).

**Query parameters:**

| Param | Required | Default | Description |
|-------|----------|---------|-------------|
| `symbol` | no | `GVAR/USD` | |
| `limit` | no | `100` | Max levels per side (server may cap) |

**Response:**

| Field | Type | Notes |
|-------|------|-------|
| `symbol` | string | |
| `bids`, `asks` | `[price, amount][]` | Sorted best-first |
| `timestamp`, `datetime` | number / string | |
| `info` | object | `real_orders`, `record_count`, … |

**Example:**

```bash
curl -sS 'https://exchange.datadefi.ai/api/ccxt/orderbook?symbol=CVAR/USD&limit=5' | jq '{bids: .bids[0:2], asks: .asks[0:2]}'
```

**Note:** Requires DB for live orders; LRB symbols get synthetic ladders when empty.

---

## `GET /ohlcv`

Candlestick series (synthetic generator for preview).

**Query parameters:**

| Param | Required | Default | Description |
|-------|----------|---------|-------------|
| `symbol` | no | `GVAR/USD` | |
| `timeframe` | no | `1d` | `1m`, `5m`, `15m`, `1h`, `4h`, `1d`, `1w` |
| `since` | no | — | Start ms timestamp |
| `limit` | no | `100` | Max candles (cap 1000) |

**Response:** `number[][]` — `[timestamp, open, high, low, close, volume]` per CCXT convention.

**Example:**

```bash
curl -sS 'https://exchange.datadefi.ai/api/ccxt/ohlcv?symbol=BRCA/USD&timeframe=1d&limit=3'
```

---

## `OPTIONS /*`

CORS preflight — `204` with `Access-Control-Allow-Origin: *`.

---

## CCXT Python mapping

With `day1_ccxt.day1`:

| CCXT method | HTTP |
|-------------|------|
| `fetch_markets()` | `GET /markets` |
| `fetch_ticker(symbol)` | `GET /ticker?symbol=` |
| `fetch_order_book(symbol, limit)` | `GET /orderbook?symbol=&limit=` |
| `fetch_ohlcv(symbol, timeframe, since, limit)` | `GET /ohlcv?...` |

## JS client mapping

`DataDeFiCcxtClient`: `fetchMarkets`, `fetchTicker`, `fetchOrderBook`, `fetchOHLCV` — same paths.

## Related REST (not under `/api/ccxt`)

| Path | Role |
|------|------|
| `GET /api/pricing/suggested-micropay?endpoint=ccxt/markets` | Dynamic price hint |
| `GET /api/lrb` | Raw LRB catalog |
| `GET /docs` | OpenAPI / human docs on exchange |
