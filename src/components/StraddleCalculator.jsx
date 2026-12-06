import { calculateStraddle, formatRaw } from '../utils/optionChain.js';

export default function StraddleCalculator({ call, put }) {
  const total = calculateStraddle(call?.ltp, put?.ltp);
  return (
    <section aria-labelledby="straddle-heading">
      <h2 id="straddle-heading">ATM straddle</h2>
      <dl className="straddle">
        <div>
          <dt>Call LTP</dt>
          <dd>{formatRaw(call?.ltp)}</dd>
        </div>
        <div>
          <dt>Put LTP</dt>
          <dd>{formatRaw(put?.ltp)}</dd>
        </div>
        <div className="total">
          <dt>Raw straddle</dt>
          <dd>{formatRaw(total)}</dd>
        </div>
      </dl>
      <p className="muted">
        Values are displayed in raw API integer units. The exact currency conversion scale was not
        established in the documentation reviewed.
      </p>
    </section>
  );
}
