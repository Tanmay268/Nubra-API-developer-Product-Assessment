import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { validate, validateOptionChain, validateCurrentPrice } from '../scripts/validate-response.js';
import {
  formatExpiry,
  findAtmPair,
  calculateStraddle,
  buildChainRows,
} from '../src/utils/optionChain.js';

const load = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const chainFixture = () => load('sample-responses/option-chain.json');
const priceFixture = () => load('sample-responses/current-price.json');

describe('sample fixtures match assessment observations', () => {
  it('option chain ATM values', () => {
    const { chain } = chainFixture();
    expect(chain.atm).toBe(2565000);
    expect(chain.cp).toBe(2563935);
    expect(chain.expiry).toBe('20261208');
    expect(chain.ce[0]).toMatchObject({ symbol: 'NIFTY26D0825650CE', ref_id: 1873344, inst_id: 42747, ltp: 19740 });
    expect(chain.pe[0]).toMatchObject({ symbol: 'NIFTY26D0825650PE', ref_id: 1873345, inst_id: 42749, ltp: 15930 });
  });

  it('current price is the exact observed response and matches cp', () => {
    expect(priceFixture()).toEqual({
      message: 'current price',
      price: 2563935,
      change: -0.11940008,
      prev_close: 2567000,
      exchange: 'NSE',
    });
    expect(priceFixture().price).toBe(chainFixture().chain.cp);
  });

  it('dashboard copy is identical to the sample-responses fixture', () => {
    expect(load('src/data/sampleOptionChain.json')).toEqual(chainFixture());
  });
});

describe('validator', () => {
  it('accepts the option-chain fixture', () => {
    expect(validateOptionChain(chainFixture())).toEqual([]);
    expect(validate(chainFixture()).kind).toBe('option-chain');
  });

  it('accepts the current-price fixture', () => {
    expect(validateCurrentPrice(priceFixture())).toEqual([]);
    expect(validate(priceFixture()).kind).toBe('current-price');
  });

  it('rejects a response without chain', () => {
    expect(validateOptionChain({ message: 'x' })).toContain('Top-level "chain" is missing');
  });

  it('rejects wrong types for atm and cp', () => {
    const bad = chainFixture();
    bad.chain.atm = '2565000';
    delete bad.chain.cp;
    const errors = validateOptionChain(bad);
    expect(errors.some((e) => e.includes('chain.atm must be a number'))).toBe(true);
    expect(errors).toContain('chain.cp is missing');
  });

  it('rejects entries missing identifying fields', () => {
    const bad = chainFixture();
    delete bad.chain.ce[0].symbol;
    bad.chain.pe = {};
    const errors = validateOptionChain(bad);
    expect(errors).toContain('chain.ce[0] is missing "symbol"');
    expect(errors.some((e) => e.startsWith('chain.pe must be an array'))).toBe(true);
  });

  it('does not require undocumented fields', () => {
    const lean = chainFixture();
    lean.chain.ce = [{ ref_id: 1, symbol: 'X', inst_id: 2, sp: 3 }];
    expect(validateOptionChain(lean)).toEqual([]);
  });

  it('rejects non-object input', () => {
    expect(validateOptionChain([])).toHaveLength(1);
  });
});

describe('option chain helpers', () => {
  it('formats expiries', () => {
    expect(formatExpiry('20261208')).toBe('8 December 2026');
    expect(formatExpiry('20261215')).toBe('15 December 2026');
    expect(formatExpiry('bad')).toBe('bad');
  });

  it('finds the ATM pair and computes the raw straddle', () => {
    const { chain } = chainFixture();
    const { strike, call, put } = findAtmPair(chain);
    expect(strike).toBe(2565000);
    expect(calculateStraddle(call.ltp, put.ltp)).toBe(35670);
  });

  it('returns null straddle when a leg is missing', () => {
    expect(calculateStraddle(19740, undefined)).toBeNull();
    expect(calculateStraddle(null, 1)).toBeNull();
  });

  it('builds only rows that exist in the fixture', () => {
    const rows = buildChainRows(chainFixture().chain);
    expect(rows).toHaveLength(1);
    expect(rows[0].isAtm).toBe(true);
  });
});
