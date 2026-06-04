# DataDeFi CCXT — one-pager

**Headline:** Trade-shaped genomic data indices over a public CCXT API.

**Problem:** Biomedical data is locked behind ad hoc APIs and opaque pricing. Agents and dashboards need a familiar market layer before they pay per query.

**Solution:** DataDeFi runs `exchange.datadefi.ai/api/ccxt` — markets, tickers, order books, and OHLCV for LRB-backed instruments (`CVAR/USD`, `EQTL/USD`, …). Ship the `public/` reference folder: Python + JS clients, docs, validators, and a browser demo.

**Try it now**

```bash
curl -sS https://exchange.datadefi.ai/api/ccxt/markets | head
python3 public/scripts/validate_ccxt_sink.py
```

**Differentiators**

- Genomic **instruments**, not crypto tickers
- **Public** CCXT sink; **x402** for variant-level APIs
- **Dynamic** micropay hints from the same LRB catalog

**Contact / next step:** Integrate the sink, then add x402 MCP tools at `x402.datadefi.ai` for ClinVar/gnomAD execution.

**Short social blurb**

> DataDeFi now ships a public CCXT feed for genomic data indices — markets, tickers, books, OHLCV on exchange.datadefi.ai. Clone the reference package, run validate_ccxt_sink.py, open webapp/index.html. Paid genomics still via x402.
