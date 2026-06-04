/**
 * DataDeFi CCXT-compatible public feed client (thin fetch wrapper).
 *
 * Default base: https://exchange.datadefi.ai/api/ccxt
 * Override: DATADEFI_CCXT_BASE_URL env (Node) or options.baseUrl
 */

const DEFAULT_ORIGIN = "https://exchange.datadefi.ai";

export class DataDeFiCcxtClient {
  /**
   * @param {{ baseUrl?: string, apiKey?: string, fetch?: typeof fetch }} [options]
   */
  constructor(options = {}) {
    const origin = (
      options.baseUrl ||
      (typeof process !== "undefined" && process.env?.DATADEFI_CCXT_BASE_URL) ||
      `${DEFAULT_ORIGIN}/api/ccxt`
    )
      .trim()
      .replace(/\/$/, "");
    this.baseUrl = origin.endsWith("/api/ccxt") ? origin : `${origin.replace(/\/api\/ccxt$/, "")}/api/ccxt`;
    this.apiKey = options.apiKey || process.env?.DATADEFI_API_KEY || "";
    this._fetch = options.fetch || globalThis.fetch;
    if (!this._fetch) {
      throw new Error("fetch is not available; pass options.fetch");
    }
  }

  _headers() {
    const h = { Accept: "application/json" };
    if (this.apiKey) h.Authorization = `Bearer ${this.apiKey}`;
    return h;
  }

  async _get(path, params = {}) {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
    const res = await this._fetch(url.toString(), { headers: this._headers() });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`CCXT ${path} failed: HTTP ${res.status} ${text.slice(0, 200)}`);
    }
    return res.json();
  }

  /** @returns {Promise<object[]>} */
  fetchMarkets() {
    return this._get("/markets");
  }

  /** @param {string} symbol e.g. CVAR/USD */
  fetchTicker(symbol) {
    return this._get("/ticker", { symbol });
  }

  /** @param {string} symbol @param {number} [limit] */
  fetchOrderBook(symbol, limit = 100) {
    return this._get("/orderbook", { symbol, limit });
  }

  /**
   * @param {string} symbol
   * @param {string} [timeframe] 1m|5m|15m|1h|4h|1d|1w
   * @param {number|null} [since] ms timestamp
   * @param {number} [limit]
   */
  fetchOHLCV(symbol, timeframe = "1d", since = null, limit = 100) {
    const params = { symbol, timeframe, limit };
    if (since != null) params.since = since;
    return this._get("/ohlcv", params);
  }
}

export default DataDeFiCcxtClient;
