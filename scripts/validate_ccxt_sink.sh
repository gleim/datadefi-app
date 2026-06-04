#!/usr/bin/env bash
# Shell wrapper: run Python validator, or basic curl probes if python3 missing.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ORIGIN="${DATADEFI_API_BASE_URL:-${DAY1_BASE_URL:-https://exchange.datadefi.ai}}"
ORIGIN="${ORIGIN%/}"
BASE="${DATADEFI_CCXT_BASE_URL:-$ORIGIN/api/ccxt}"
BASE="${BASE%/}"

if command -v python3 >/dev/null 2>&1; then
  exec python3 "$ROOT/scripts/validate_ccxt_sink.py" "$@"
fi

echo "python3 not found — curl fallback (markets + ticker only)"
curl -fsS "$BASE/markets" | head -c 400
echo ""
curl -fsS "$BASE/ticker?symbol=CVAR/USD" | head -c 400
echo ""
echo "OK (limited curl check)"
