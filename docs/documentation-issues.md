# Documentation issues

These are findings from reviewing Nubra's REST API v3 documentation during the assessment, ranked by priority. They are observations about the documentation as reviewed, not claims that the API is broken. The API returned usable data for every call made.

| ID | Title | Priority |
| --- | --- | --- |
| ISS-2 | Missing price-unit conversion guidance | High |
| ISS-3 | Missing nearest-expiry selection guidance | High |
| ISS-1 | Option Chain response schema naming inconsistency | Medium |

The numbering is the order the issues were found. The ranking is by priority.

## ISS-2: Missing price-unit conversion guidance

**Priority:** High

**Documentation location:** Option Chain API and Current Price API pages (response attribute descriptions for `sp`, `ltp`, `atm`, `cp`, `price`).

**Problem:** The documentation does not establish the precise conversion scale for option-chain strike and premium values. The Current Price page describes values as exchange-defined integer units, without stating what the unit is.

**Partner impact:** A developer cannot turn `ltp` into a premium or `sp` into a strike without guessing. A wrong guess gives a wrong straddle price with no error to warn them. In this project the values are shown as raw integers for that reason.

**Proposed improvement:** For each price field, state the unit and the conversion formula. Note whether the scale differs by exchange or segment. Add a worked example, for instance converting the ATM straddle in the sample response end to end.

## ISS-3: Missing nearest-expiry selection guidance

**Priority:** High

**Documentation location:** Option Chain API page (`expiry` parameter and `all_expiries` response field).

**Problem:** The documentation exposes the available expiries but does not describe a complete workflow for choosing the nearest valid one. It does not cover weekly versus monthly expiries, rollover on expiry day, or what happens when `expiry` is omitted.

**Partner impact:** The most common first task is "give me the nearest expiry". Without a described workflow each partner writes their own logic, and may miscount around expiry day or rely on behaviour that is not guaranteed.

**Proposed improvement:** Add an expiry-selection guide covering the available expiries, the date format, how to select one, rollover handling, and the behaviour when `expiry` is omitted. Include a short example that reads `all_expiries` and picks the earliest valid entry.

## ISS-1: Option Chain response schema naming inconsistency

**Priority:** Medium

**Documentation location:** Option Chain API page, Response Attributes table versus the JSON example.

**Problem:** The Response Attributes table uses expanded names while the JSON example and the observed UAT response use abbreviated keys.

| Table name | Key in the JSON |
| --- | --- |
| `at_the_money_strike` | `atm` |
| `current_price` | `cp` |
| `timestamp` | `ts` |
| `strike_price` | `sp` |
| `lot_size` | `ls` |
| `last_traded_price` | `ltp` |
| `open_interest` | `oi` |

**Partner impact:** A developer who writes a parser from the table gets undefined fields. They have to work out the mapping by comparing the table to a live response.

**Proposed improvement:** Make the schema table match the serialized JSON. Document the type, nullability and description of each field. The assessment response showed `null` for `prev_oi` on every entry and for `iv` and `volume` on some entries.
