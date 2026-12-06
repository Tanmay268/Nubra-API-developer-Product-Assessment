# Current Price guide

## Endpoint

```
GET /optionchains/{instrument}/price?exchange={exchange}
```

Example:

```
GET https://uatapi.nubra.io/optionchains/NIFTY/price?exchange=NSE
```

Same two authentication headers as the other endpoints. See [authentication.md](authentication.md).

## Observed response

From UAT, 4 December 2026, 09:32 IST. Saved in [sample-responses/current-price.json](../sample-responses/current-price.json).

```json
{
  "message": "current price",
  "price": 2563935,
  "change": -0.11940008,
  "prev_close": 2567000,
  "exchange": "NSE"
}
```

| Field | Notes |
| --- | --- |
| `message` | Status text. |
| `price` | Current price of the underlying. |
| `change` | Looks like a percentage change (see below). The assessment did not confirm this against documentation. |
| `prev_close` | Previous close. |
| `exchange` | Exchange the price belongs to. |

## Units

The documentation describes `price` as an exchange-defined integer but does not state the conversion scale. This project shows it raw.

## Cross-check with the option chain

`price` (2563935) equals `chain.cp` in the Option Chain response captured at the same snapshot. That suggests `cp` is the current underlying price. The documentation reviewed did not label `cp` explicitly, so this is an inference from matching values.

`change` is consistent with a percentage move from `prev_close`:

```
(2563935 - 2567000) / 2567000 * 100 = -0.1194...
```

Again, an observation, not a documented formula.
