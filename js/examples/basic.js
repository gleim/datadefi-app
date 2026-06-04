#!/usr/bin/env node
/**
 * Minimal CCXT sink example (Node 18+).
 * DATADEFI_CCXT_BASE_URL optional (default exchange.datadefi.ai).
 */

import { DataDeFiCcxtClient } from "../datadefi_ccxt.js";

const symbol = process.env.DATADEFI_CCXT_SYMBOL || "CVAR/USD";
const client = new DataDeFiCcxtClient();

const markets = await client.fetchMarkets();
const symbols = markets.map((m) => m.symbol).sort();
console.log(`Markets: ${symbols.length} (sample: ${symbols.slice(0, 6).join(", ")})`);

const sym = symbols.includes(symbol) ? symbol : symbols[0];
const ticker = await client.fetchTicker(sym);
console.log(`Ticker ${sym}:`, { last: ticker.last, bid: ticker.bid, ask: ticker.ask });

const book = await client.fetchOrderBook(sym, 5);
console.log(`Order book: ${book.bids?.length} bids, ${book.asks?.length} asks`);

console.log("OK — CCXT sink validated");
