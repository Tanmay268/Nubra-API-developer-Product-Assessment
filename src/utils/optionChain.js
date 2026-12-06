// Helpers for reading a Nubra option-chain response.
// All price values are raw API integers. No currency conversion is applied,
// because the conversion scale was not established in the documentation reviewed.

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "20261208" -> "8 December 2026". Returns the input unchanged if it is not YYYYMMDD. */
export function formatExpiry(yyyymmdd) {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(String(yyyymmdd));
  if (!match) return String(yyyymmdd);
  const [, year, month, day] = match;
  const monthName = MONTHS[Number(month) - 1];
  if (!monthName) return String(yyyymmdd);
  return `${Number(day)} ${monthName} ${year}`;
}

/** Returns the call and put entries whose strike (sp) equals chain.atm. */
export function findAtmPair(chain) {
  if (!chain) return { strike: null, call: null, put: null };
  const call = (chain.ce ?? []).find((e) => e.sp === chain.atm) ?? null;
  const put = (chain.pe ?? []).find((e) => e.sp === chain.atm) ?? null;
  return { strike: chain.atm ?? null, call, put };
}

/** Sum of two LTP values in raw API units, or null if either is missing. */
export function calculateStraddle(callLtp, putLtp) {
  if (!Number.isFinite(callLtp) || !Number.isFinite(putLtp)) return null;
  return callLtp + putLtp;
}

/** Builds table rows by pairing ce and pe entries on strike. Only real entries are used. */
export function buildChainRows(chain) {
  if (!chain) return [];
  const strikes = new Set([...(chain.ce ?? []), ...(chain.pe ?? [])].map((e) => e.sp));
  return [...strikes]
    .sort((a, b) => a - b)
    .map((strike) => ({
      strike,
      call: (chain.ce ?? []).find((e) => e.sp === strike) ?? null,
      put: (chain.pe ?? []).find((e) => e.sp === strike) ?? null,
      isAtm: strike === chain.atm,
    }));
}

/** Shows a raw integer exactly as the API returned it (no separators, no rescaling). */
export function formatRaw(value) {
  return Number.isFinite(value) ? String(value) : '-';
}
