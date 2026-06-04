# DataDeFi CCXT feed — overview

**Genomic data, exchange-shaped.** DataDeFi publishes a CCXT-compatible market feed so agents, quant tooling, and dashboards can discover **LRB-indexed data instruments** (ClinVar pathogenicity, eQTL bundles, expression profiles, and more) with familiar `markets`, `ticker`, `orderbook`, and `ohlcv` calls.

## What it is

- A **public REST sink** on `exchange.datadefi.ai` — no x402 wallet required for CCXT routes.
- A **reference SDK** (Python CCXT stub + JavaScript fetch wrapper) you can vendor in one folder.
- A **validation kit** and browser demo to prove connectivity in seconds.

## What it is not

- Not a clone of Binance/Coinbase symbol sets — instruments are genomic indices, not 1:1 crypto replicas.
- Not a substitute for paid variant APIs (ClinVar, gnomAD, …) — use the x402 gateway when you need base-pair-level records.

## Who uses it

- **Agent builders** (Virtuals, MCP hosts) wiring market screens before paid tool calls.
- **Research ops** prototyping dashboards without standing up a full exchange stack.
- **Partners** evaluating DataDeFi instrument design before MCP integration.

## Links

- Live feed: https://exchange.datadefi.ai/api/ccxt/markets
- Demo: `webapp/index.html` in this package
- Paid genomics: https://x402.datadefi.ai
