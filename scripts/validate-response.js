#!/usr/bin/env node
// Validates a saved Nubra option-chain or current-price response against the
// structure observed during the assessment. Only fields seen in the observed
// responses are checked. Unknown extra fields are ignored.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);

const ENTRY_REQUIRED = {
  ref_id: 'number',
  symbol: 'string',
  inst_id: 'number',
  sp: 'number',
};

function checkType(value, type) {
  return type === 'number' ? isNumber(value) : typeof value === type;
}

function validateEntries(list, side, errors) {
  if (!Array.isArray(list)) {
    errors.push(`chain.${side} must be an array (got ${describe(list)})`);
    return;
  }
  list.forEach((entry, i) => {
    const path = `chain.${side}[${i}]`;
    if (!isObject(entry)) {
      errors.push(`${path} must be an object`);
      return;
    }
    for (const [field, type] of Object.entries(ENTRY_REQUIRED)) {
      if (!(field in entry)) errors.push(`${path} is missing "${field}"`);
      else if (!checkType(entry[field], type)) {
        errors.push(`${path}.${field} must be a ${type} (got ${describe(entry[field])})`);
      }
    }
    // ltp is expected on observed entries, but null is tolerated.
    if ('ltp' in entry && entry.ltp !== null && !isNumber(entry.ltp)) {
      errors.push(`${path}.ltp must be a number or null (got ${describe(entry.ltp)})`);
    }
  });
}

function describe(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

export function validateOptionChain(data) {
  const errors = [];
  if (!isObject(data)) return [`Response must be a JSON object (got ${describe(data)})`];

  if (!('chain' in data)) {
    errors.push('Top-level "chain" is missing');
    return errors;
  }
  if (!isObject(data.chain)) {
    errors.push(`"chain" must be an object (got ${describe(data.chain)})`);
    return errors;
  }
  for (const key of ['exchange', 'message']) {
    if (!(key in data)) errors.push(`Top-level "${key}" is missing`);
    else if (typeof data[key] !== 'string') errors.push(`"${key}" must be a string`);
  }

  const { chain } = data;
  for (const key of ['atm', 'cp']) {
    if (!(key in chain)) errors.push(`chain.${key} is missing`);
    else if (!isNumber(chain[key])) {
      errors.push(`chain.${key} must be a number (got ${describe(chain[key])})`);
    }
  }
  for (const side of ['ce', 'pe']) {
    if (!(side in chain)) errors.push(`chain.${side} is missing`);
    else validateEntries(chain[side], side, errors);
  }
  if ('all_expiries' in chain && !Array.isArray(chain.all_expiries)) {
    errors.push('chain.all_expiries must be an array when present');
  }
  return errors;
}

export function validateCurrentPrice(data) {
  const errors = [];
  if (!isObject(data)) return [`Response must be a JSON object (got ${describe(data)})`];
  for (const key of ['price', 'prev_close']) {
    if (!(key in data)) errors.push(`"${key}" is missing`);
    else if (!isNumber(data[key])) errors.push(`"${key}" must be a number`);
  }
  if ('change' in data && !isNumber(data.change)) errors.push('"change" must be a number');
  for (const key of ['message', 'exchange']) {
    if (!(key in data)) errors.push(`"${key}" is missing`);
    else if (typeof data[key] !== 'string') errors.push(`"${key}" must be a string`);
  }
  return errors;
}

// A current-price response has "price" at the top level and no "chain".
export function validate(data) {
  if (isObject(data) && 'price' in data && !('chain' in data)) {
    return { kind: 'current-price', errors: validateCurrentPrice(data) };
  }
  return { kind: 'option-chain', errors: validateOptionChain(data) };
}

function main(argv) {
  const file = argv[2];
  if (!file) {
    console.error('Usage: node scripts/validate-response.js <response.json>');
    return 2;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`Could not read or parse ${file}: ${err.message}`);
    return 2;
  }
  const { kind, errors } = validate(data);
  if (errors.length > 0) {
    console.error(`INVALID ${kind} response: ${file}`);
    errors.forEach((e) => console.error(`  - ${e}`));
    return 1;
  }
  console.log(`OK: ${file} looks like a valid ${kind} response`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv);
}
