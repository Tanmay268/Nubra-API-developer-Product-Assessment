# Authentication

The REST API v3 documentation shows two headers on authenticated requests.

| Header | Value |
| --- | --- |
| `Authorization` | `Bearer <ACCESS_TOKEN>` |
| `x-device-id` | `<DEVICE_ID>` |

Both values in this repository are placeholders. No real credential is, or should ever be, stored here.

## What this guide does not cover

How to obtain an access token or a device id. This project does not document a login flow or a token endpoint, because none was verified in the assessment. Follow Nubra's own documentation for that.

## Using the values

Put them in environment variables:

```bash
cp .env.example .env
# edit .env with your own values
```

The example scripts read `NUBRA_ACCESS_TOKEN` and `NUBRA_DEVICE_ID` from the environment (or from `.env` at the repository root) and send them as the two headers above.

## Handling credentials safely

- `.env` is listed in `.gitignore`. Check `git status` before every commit.
- Never paste a token into a script, a README, an issue or a screenshot.
- Do not use `curl -v` in shared terminals or CI logs. Verbose output prints request headers, including the token.
- A token that was committed once must be treated as leaked, even if the commit is later removed. Revoke it and get a new one.
- Commit history is public on public repositories, and forks keep copies.

## Why this matters

An access token acts as you. Anyone holding it can make requests against your account for as long as it is valid. Keeping it out of version control is the cheapest protection available.
