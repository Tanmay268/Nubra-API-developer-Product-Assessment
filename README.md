# Nubra API Developer Experience Toolkit

A small toolkit that shows how onboarding for Nubra's REST API v3 market-data endpoints could be easier: a quick-start, copy-paste examples, sample responses, a response validator and a sample-data option chain explorer.

> **Independent assessment prototype.** This project is not affiliated with, endorsed by, or maintained by Nubra. It is not production-ready and not for trading.

## Problem

Fetching the nearest NIFTY expiry, finding the ATM strike and computing the straddle sounds like a ten-minute task. In the assessment it took longer, because the docs did not state price units, did not describe how to choose an expiry, and used field names in the schema table that differ from the JSON. This repository documents those gaps and shows what a smoother first call could look like.

## What is real and what is proposed

| Kind | Examples |
| --- | --- |
| Documented by Nubra | Endpoints, auth headers, response attributes, example request |
| Observed in the assessment | UAT responses on 4 Dec 2026, 09:32 IST, field names in the real JSON |
| Sample fixtures | `sample-responses/*.json` and `src/data/sampleOptionChain.json` |
| Proposed here | The quick-start structure, the validator, the documentation fixes, the proposal |

Nothing in "Proposed here" is an existing Nubra feature.

## Features

- Quick-start, authentication, Option Chain and Current Price guides in [docs/](docs/quickstart.md)
- Two cURL scripts that read credentials from environment variables
- Sample responses from the assessment capture
- A Node.js validator for saved responses
- A React explorer with an expiry selector, ATM option pair and raw straddle, using only saved data
- A ranked [documentation issue report](docs/documentation-issues.md) and a [product proposal](docs/product-proposal.md)

## Project structure

```
docs/               guides, issue report, proposal
examples/           option-chain.sh, current-price.sh
sample-responses/   saved fixtures and a README on what was trimmed
scripts/            validate-response.js
src/                React explorer (components, pages, utils, data)
tests/              Vitest tests
```

## Setup

Requires Node.js 18 or later.

```bash
npm install
```

## Run the dashboard

```bash
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). No API credentials are needed. The dashboard reads saved data and never calls the API.

Build for production with `npm run build`.

## Screenshots

No screenshots are committed yet. To add one:

1. Run `npm run dev` and open the page.
2. Capture the browser window.
3. Save it as `docs/images/dashboard.png`.
4. Reference it here with a standard Markdown image tag.

## Validate a response

```bash
node scripts/validate-response.js sample-responses/option-chain.json
node scripts/validate-response.js sample-responses/current-price.json
```

Exit code 0 means the file matches the observed structure. Exit code 1 means validation errors, which are printed. Exit code 2 means the file could not be read. `npm run validate` checks both fixtures.

## Run the tests

```bash
npm test
```

## API examples

```bash
cp .env.example .env     # fill in your own values, never commit .env
./examples/option-chain.sh
./examples/current-price.sh
```

The scripts use `NUBRA_BASE_URL`, `NUBRA_ACCESS_TOKEN` and `NUBRA_DEVICE_ID`. They need a valid account and were not run against the live API as part of this repository. On Windows, use Git Bash or WSL. Details are in [docs/quickstart.md](docs/quickstart.md).

## Sample data limitations

- The option-chain fixture holds only the ATM call and put for the 8 December 2026 expiry. It is not a full chain.
- No data exists for the 15 December 2026 expiry, and the dashboard says so instead of reusing the other expiry's data.
- Prices and strikes are raw API integers. The conversion scale was not established, so nothing is converted to rupees.
- The fixtures are assessment samples, not live market data. See [sample-responses/README.md](sample-responses/README.md).

## Documentation issues addressed

In priority order, see [docs/documentation-issues.md](docs/documentation-issues.md):

1. ISS-2 (High): missing price-unit conversion guidance
2. ISS-3 (High): missing nearest-expiry selection guidance
3. ISS-1 (Medium): Option Chain response schema naming inconsistency

These are observations about the documentation as reviewed, not claims that the API is broken.

## Future improvements

- Replace the minimal fixture with a full chain once permission to publish it is confirmed.
- Fill in unit conversion docs once Nubra confirms the scale.
- Add an expiry-selection helper once the omitted-expiry behaviour is documented.
- Add a Windows-native (PowerShell) version of the examples.

## Disclaimer

This is a learning and assessment project. It provides no financial advice, and its data is a static snapshot. Do not use it to make trading decisions. Product and company names belong to their owners.

## License

MIT, see [LICENSE](LICENSE).
