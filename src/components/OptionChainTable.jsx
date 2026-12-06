import { buildChainRows, formatRaw } from '../utils/optionChain.js';

export default function OptionChainTable({ chain }) {
  const rows = buildChainRows(chain);
  return (
    <section aria-labelledby="chain-heading">
      <h2 id="chain-heading">Option chain</h2>
      <p className="muted">
        Minimal sample: this fixture holds only the ATM strike. It is not a full market chain, and
        no other strikes are shown because none were captured. LTP values are raw API integers.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Strike</th>
              <th scope="col">Call symbol</th>
              <th scope="col" className="num">Call LTP</th>
              <th scope="col">Put symbol</th>
              <th scope="col" className="num">Put LTP</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.strike} className={row.isAtm ? 'atm' : undefined}>
                <td>
                  {formatRaw(row.strike)}
                  {row.isAtm && <span className="tag">ATM</span>}
                </td>
                <td>{row.call?.symbol ?? '-'}</td>
                <td className="num">{formatRaw(row.call?.ltp)}</td>
                <td>{row.put?.symbol ?? '-'}</td>
                <td className="num">{formatRaw(row.put?.ltp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
