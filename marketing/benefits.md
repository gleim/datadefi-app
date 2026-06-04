# Benefits and use cases

## For agent developers

- **Familiar API** — drop in CCXT or the thin JS client instead of learning bespoke genomic REST first.
- **Fast health checks** — `validate_ccxt_sink.py` gives a green/red report for CI.
- **Clear upgrade path** — same vendor folder documents x402/MCP for paid ClinVar/gnomAD when the agent needs records.

## For data partners

- **Instrument transparency** — `markets[].info` exposes asset class, record counts, licenses, and LRB source metadata.
- **No silent external symbols** — catalog policy rejects 1:1 replica tickers; validators enforce allowlists from live markets.
- **Aligned pricing story** — LRB `base_price` ties to suggested micropay hints on the exchange.

## For platform operators

- **Self-contained package** — copy `public/` once; marketing + docs + scripts travel together.
- **CORS-friendly** — browser demo works against production without a build step.
- **Operational separation** — CCXT sink stays public while x402 gates high-value genomic routes.

## Typical flows

1. **Market explorer** — markets → ticker → orderbook for one LRB symbol.
2. **Agent preamble** — refresh markets, show top instruments, then call x402 tools for gene queries.
3. **Staging gate** — run validation script after each exchange deploy.
