import { formatExpiry } from '../utils/optionChain.js';

export default function ExpirySelector({ expiries, selected, onChange }) {
  return (
    <div className="field">
      <label htmlFor="expiry">Expiry</label>
      <select id="expiry" value={selected} onChange={(e) => onChange(e.target.value)}>
        {expiries.map((expiry) => (
          <option key={expiry} value={expiry}>
            {formatExpiry(expiry)}
          </option>
        ))}
      </select>
    </div>
  );
}
