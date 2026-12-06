#!/usr/bin/env bash
# Fetch an option chain from the Nubra REST API v3.
#
# Required environment variables:
#   NUBRA_BASE_URL      https://uatapi.nubra.io (UAT) or https://api.nubra.io (production)
#   NUBRA_ACCESS_TOKEN  your access token, sent as "Authorization: Bearer ..."
#   NUBRA_DEVICE_ID     your device id, sent as "x-device-id"
#
# Optional (defaults in brackets):
#   NUBRA_INSTRUMENT    underlying symbol, not a contract symbol [NIFTY]
#   NUBRA_EXCHANGE      exchange, passed explicitly [NSE]
#   NUBRA_EXPIRY        expiry as YYYYMMDD, e.g. 20261208 [omitted]
#
# Usage:
#   cp .env.example .env   # then edit .env
#   ./examples/option-chain.sh

set -euo pipefail

# Load .env from the repository root if it exists.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -f "$ROOT/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$ROOT/.env"
  set +a
fi

for var in NUBRA_BASE_URL NUBRA_ACCESS_TOKEN NUBRA_DEVICE_ID; do
  if [ -z "${!var:-}" ]; then
    echo "Error: $var is not set. See .env.example." >&2
    exit 1
  fi
done

INSTRUMENT="${NUBRA_INSTRUMENT:-NIFTY}"
EXCHANGE="${NUBRA_EXCHANGE:-NSE}"
URL="${NUBRA_BASE_URL%/}/optionchains/${INSTRUMENT}?exchange=${EXCHANGE}"
if [ -n "${NUBRA_EXPIRY:-}" ]; then
  URL="${URL}&expiry=${NUBRA_EXPIRY}"
fi

echo "GET $URL" >&2

BODY="$(mktemp)"
trap 'rm -f "$BODY"' EXIT

# -sS: quiet but still show errors. The token is passed in a header and is never echoed.
STATUS="$(curl -sS -o "$BODY" -w '%{http_code}' \
  -H "Authorization: Bearer ${NUBRA_ACCESS_TOKEN}" \
  -H "x-device-id: ${NUBRA_DEVICE_ID}" \
  "$URL")" || { echo "Error: request failed (network or TLS problem)." >&2; exit 1; }

if [ "$STATUS" != "200" ]; then
  echo "Error: HTTP $STATUS" >&2
  cat "$BODY" >&2
  echo >&2
  exit 1
fi

if command -v jq >/dev/null 2>&1; then
  jq . "$BODY"
else
  cat "$BODY"
  echo
fi
