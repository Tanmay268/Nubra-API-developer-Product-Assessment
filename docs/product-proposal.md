# Proposal: reduce time to first successful API call

This is a proposal from an independent assessment. None of it describes an existing Nubra feature.

## Problem

The assessment task was to fetch the nearest NIFTY expiry, find the ATM strike and compute the straddle. Three things slowed that down:

- The response field names in the table did not match the JSON (ISS-1).
- The price unit was not stated, so the result could not be interpreted with confidence (ISS-2).
- There was no described way to pick the nearest expiry (ISS-3).

None of these blocks the API call itself. They block the developer from knowing whether the call gave the right answer.

## Proposed solution

A small, versioned "first call" kit published beside the API reference:

1. A quick-start that ends with a real result (the ATM straddle) instead of stopping at a 200 response.
2. A field-level schema that matches the JSON, with units, types and nullability.
3. An expiry-selection guide with a code example.
4. Copy-paste cURL scripts that read credentials from environment variables.
5. Sample responses and a validator, so a developer can check their parsing without a live call.

This repository is a working sketch of items 1 to 5, built only from what was observed.

## Why this solution

- It needs documentation and fixtures, not API changes, so it can ship without engineering work on the API.
- It targets the failures that were actually hit, not hypothetical ones.
- Saved samples let a developer start before they have working credentials.

Alternatives considered: an interactive API console (more useful, much more to build and secure), and client SDKs (higher maintenance). Either could follow if the kit shows demand.

## Success metrics

Proposed, to be measured by Nubra:

- Median time from first visit to first successful Option Chain call.
- Share of new developers whose first call succeeds without a support request.
- Support tickets per new developer about units, field names and expiry.
- Quick-start completion rate (reached the straddle step).

No baseline for these is known to this project.

## Expected impact

Fewer support questions on the three topics above, and faster first calls. The size of the effect is unknown until baselines exist. This proposal makes no numeric claim.

## Limits

The review covered two endpoints on UAT. Behaviour on production, other exchanges, or other endpoints was not tested.
