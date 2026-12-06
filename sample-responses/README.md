# Sample responses

These are assessment sample fixtures, not live market data.

| File | Source | Completeness |
| --- | --- | --- |
| `current-price.json` | `GET /optionchains/NIFTY/price?exchange=NSE` on UAT, 4 December 2026, 09:32 IST | Exact observed response. |
| `option-chain.json` | `GET /optionchains/NIFTY?exchange=NSE&expiry=20261208` on UAT, same snapshot | Minimal subset. Only the ATM call and put are kept. |

What was trimmed from `option-chain.json`:

- The original `ce` and `pe` arrays held one entry per strike (strikes from 2315000 to 2825000 in steps of 5000). Only the 2565000 strike is kept.
- The original `all_expiries` had 18 entries. Only the two recorded in the assessment (`20261208`, `20261215`) are kept.
- `underlying_instrument` keeps only the fields recorded in the assessment notes.
- `_fixture_notice` is added by this project. It is not an API field.

Nothing else was added. `src/data/sampleOptionChain.json` is a copy of `option-chain.json` for the dashboard, and a test checks the two stay identical.

Values such as `ltp` and `sp` are raw API integers. The conversion scale was not established, so do not read them as rupees.
