#!/usr/bin/env npx tsx
/**
 * TypeScript CCXT sink validator (Node 18+).
 * Usage: npx tsx scripts/validate_ccxt_sink.ts
 */

const DEFAULT_ORIGIN = "https://exchange.datadefi.ai";
const FORBIDDEN = new Set(["BTC/USD", "ETH/USD", "SOL/USD"]);
const PROBE = process.env.DATADEFI_CCXT_SYMBOL || "CVAR/USD";

function origin(): string {
  const raw = (
    process.env.DATADEFI_CCXT_BASE_URL ||
    process.env.DATADEFI_API_BASE_URL ||
    process.env.DAY1_BASE_URL ||
    DEFAULT_ORIGIN
  )
    .trim()
    .replace(/\/$/, "");
  return raw.endsWith("/api/ccxt") ? raw.slice(0, -"/api/ccxt".length) : raw;
}

function ccxt(path: string, params?: Record<string, string | number>): string {
  const u = new URL(`${origin()}/api/ccxt${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
  }
  return u.toString();
}

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json() as Promise<T>;
}

let failed = 0;
const ok = (m: string) => console.log(`  ✓ ${m}`);
const fail = (m: string) => {
  console.error(`  ✗ ${m}`);
  failed++;
};

async function run() {
  console.log("DataDeFi CCXT sink validation (TS)");
  console.log(`  Origin: ${origin()}`);

  const markets = await get<Array<{ symbol: string }>>(ccxt("/markets"));
  ok(`markets — ${markets.length} symbols`);
  const symbols = new Set(markets.map((m) => m.symbol));
  if (!symbols.has(PROBE)) fail(`probe ${PROBE} missing from catalog`);
  else ok(`probe ${PROBE} in catalog`);
  for (const bad of FORBIDDEN) {
    if (symbols.has(bad)) fail(`forbidden replica symbol: ${bad}`);
  }

  const sym = symbols.has(PROBE) ? PROBE : [...symbols][0];
  const ticker = await get<Record<string, unknown>>(ccxt("/ticker", { symbol: sym }));
  ok(`ticker — last=${ticker.last}`);
  const book = await get<{ bids: unknown[]; asks: unknown[] }>(
    ccxt("/orderbook", { symbol: sym, limit: 10 }),
  );
  ok(`orderbook — ${book.bids.length} bids`);
  const ohlcv = await get<unknown[]>(ccxt("/ohlcv", { symbol: sym, timeframe: "1d", limit: 5 }));
  ok(`ohlcv — ${ohlcv.length} candles`);

  if (failed) {
    console.error(`\nFAILED — ${failed} check(s)`);
    process.exit(1);
  }
  console.log("\nPASSED");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
