# Quick start

This guide takes you from nothing to a first successful call against the Nubra REST API v3 market-data endpoints, then to the NIFTY ATM straddle.

It is an independent assessment prototype and is not official Nubra documentation. Where this guide goes beyond what Nubra documents, it says so.

## What the API does

The two endpoints used here return market data for an underlying such as NIFTY:

- **Option Chain**: call and put entries per strike for one expiry, plus the ATM strike and the current underlying price.
- **Current Price**: the latest price of the underlying, its percentage change and the previous close.

## Environments

| Environment | Base URL |
| --- | --- |
| Production | `https://api.nubra.io` |
| UAT | `https://uatapi.nubra.io` |

Use UAT while experimenting. The sample data in this repository came from UAT.

## Authentication

Every request carries two headers:

```
Authorization: Bearer <ACCESS_TOKEN>
x-device-id: <DEVICE_ID>
```

How you obtain these values is not covered here. See [authentication.md](authentication.md).

## Make the first request

1. Copy the environment template and fill in your own values:

   ```bash
   cp .env.example .env
   ```

2. Load it into your shell and call the Option Chain endpoint:

   ```bash
   set -a; . ./.env; set +a

   curl -sS \
     -H "Authorization: Bearer ${NUBRA_ACCESS_TOKEN}" \
     -H "x-device-id: ${NUBRA_DEVICE_ID}" \
     "${NUBRA_BASE_URL}/optionchains/NIFTY?exchange=NSE&expiry=20261208"
   ```

   Or use the script, which also checks the HTTP status and does not print your credentials:

   ```bash
   ./examples/option-chain.sh
   ```

3. Fetch the current price the same way:

   ```bash
   ./examples/current-price.sh
   ```

The expiry `20261208` comes from the assessment snapshot. Use an expiry from the `chain.all_expiries` list of your own response.

## Inspect the response

The top level has `chain`, `exchange` and `message`. The useful parts of `chain`:

| Field | Meaning |
| --- | --- |
| `atm` | The at-the-money strike. |
| `cp` | The current underlying price. |
| `ce`, `pe` | Arrays of call and put entries, in ascending strike order in the observed response. |
| `all_expiries` | Available expiries as `YYYYMMDD` strings. |

Save the response and check its shape with the validator:

```bash
./examples/option-chain.sh > response.json
node scripts/validate-response.js response.json
```

## Find the ATM straddle

1. Read `chain.atm`.
2. In `ce`, find the entry where `sp` equals `atm`. Read its `ltp`.
3. Do the same in `pe`.
4. Add the two `ltp` values.

With the sample data: `19740 + 15930 = 35670`.

The result is in raw API integer units. The documentation reviewed does not establish the conversion scale, so do not read 35670 as a rupee amount. See [option-chain-guide.md](option-chain-guide.md).

## Common mistakes

- Passing a contract symbol (such as `NIFTY26D0825650CE`) instead of the underlying (`NIFTY`) in the path.
- Leaving out `exchange`. Pass it explicitly.
- Writing the expiry as `2026-12-08`. The documented example uses `20261208`.
- Using a UAT token against the production URL, or the reverse. This is an assumption: the assessment did not test it.
- Committing `.env`.
- Treating `ltp` or `sp` as rupees.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `NUBRA_ACCESS_TOKEN is not set` | The variable is not exported. Run `set -a; . ./.env; set +a`. |
| HTTP 401 or 403 | Token or device id is wrong or expired. Error behaviour was not tested in the assessment, so check Nubra's documentation. |
| Empty `ce` or `pe` | Check the expiry value against `chain.all_expiries`. |
| `null` in `iv`, `volume` or `prev_oi` | Seen in the assessment response. Treat these fields as nullable. |
| `curl: (6)` or TLS errors | Network or proxy issue, not an API response. |
