# Option Chain guide

Statuses used below:

- **Documented**: stated in Nubra's REST API v3 documentation as reviewed in the assessment.
- **Observed**: seen in the UAT response captured on 4 December 2026 at 09:32 IST.
- **Undocumented**: neither of the above. Marked clearly, and not assumed.

## Endpoint

```
GET /optionchains/{instrument}?exchange={exchange}&expiry={expiry}
```

Example (documented):

```
GET https://uatapi.nubra.io/optionchains/NIFTY?exchange=NSE&expiry=20261208
```

## Parameters

| Parameter | Where | Notes |
| --- | --- | --- |
| `instrument` | Path | The underlying symbol, for example `NIFTY`. Not a contract symbol. |
| `exchange` | Query | Pass it explicitly, for example `NSE`. |
| `expiry` | Query | Optional in the documentation. The documented example uses `YYYYMMDD`. |

Undocumented: what the API returns when `expiry` is omitted. The assessment always passed it. See [ISS-3](documentation-issues.md#iss-3-missing-nearest-expiry-selection-guidance).

## Choosing an expiry

The response lists available expiries in `chain.all_expiries`. In the assessment snapshot the first two were `20261208` and `20261215`. The earlier one, 8 December 2026, was used.

A workflow that uses only documented fields:

1. Make a request and read `chain.all_expiries`. Because the behaviour with `expiry` omitted is undocumented, take the first expiry from your Nubra workspace or the documentation example if you need a starting value.
2. Pick the earliest value that is not in the past.
3. Call again with `expiry` set to that value, in `YYYYMMDD` form.

Undocumented: whether `all_expiries` mixes weekly and monthly expiries, and how rollover is handled on expiry day.

## Response structure

Top level (observed): `chain`, `exchange`, `message`.

Inside `chain` (observed):

| Field | Notes |
| --- | --- |
| `asset` | Underlying, `NIFTY`. |
| `exchange` | `NSE`. |
| `expiry` | `20261208`. |
| `atm` | At-the-money strike, `2565000`. |
| `cp` | Current underlying price, `2563935`. |
| `ce`, `pe` | Call and put entries. |
| `all_expiries` | List of expiry strings. |
| `underlying_instrument` | Object describing the underlying. |

### Field names

The documentation's Response Attributes table uses expanded names (for example `at_the_money_strike`), while the JSON example and the observed response use short keys (`atm`). This guide uses the short keys because those are what the response contains. See [ISS-1](documentation-issues.md#iss-1-option-chain-response-schema-naming-inconsistency).

## Option entries

Observed fields in each `ce` and `pe` entry:

| Field | Observed meaning (from names and values) | Notes |
| --- | --- | --- |
| `ref_id` | Nubra reference id of the option | |
| `symbol` | Contract symbol, such as `NIFTY26D0825650CE` | |
| `inst_id` | Instrument id | |
| `ts` | Timestamp | Looks like nanoseconds since the epoch. Not confirmed by documentation. |
| `sp` | Strike price | Raw integer. Scale unconfirmed. |
| `ls` | Lot size | `65` on every observed entry. |
| `ltp` | Last traded price | Raw integer. Scale unconfirmed. |
| `ltpchg` | Change in last traded price | Unit unconfirmed. |
| `iv` | Implied volatility | Can be `null`. |
| `delta`, `gamma`, `theta`, `vega` | Greeks | |
| `oi` | Open interest | |
| `volume` | Traded volume | Can be `null` on illiquid strikes. |
| `prev_oi` | Previous open interest | `null` on every entry in the assessment snapshot. |

## ATM strike and straddle

`chain.atm` is the strike nearest the underlying price. In the snapshot, `atm` was 2565000 and `cp` was 2563935.

The ATM straddle is the call and put at the ATM strike bought together. Its raw price is the sum of their `ltp` values:

| Leg | Symbol | ref_id | inst_id | ltp |
| --- | --- | --- | --- | --- |
| Call | NIFTY26D0825650CE | 1873344 | 42747 | 19740 |
| Put | NIFTY26D0825650PE | 1873345 | 42749 | 15930 |
| **Raw straddle** | | | | **35670** |

## Units

The documentation reviewed does not state the conversion scale for strike and premium values. Some of the values look like they could be scaled integers, but that is a guess, so this project shows them as raw API integer units and applies no conversion. See [ISS-2](documentation-issues.md#iss-2-missing-price-unit-conversion-guidance).
