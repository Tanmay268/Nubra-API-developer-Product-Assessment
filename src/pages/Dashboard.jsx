import { useState } from 'react';
import sample from '../data/sampleOptionChain.json';
import Header from '../components/Header.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import ExpirySelector from '../components/ExpirySelector.jsx';
import OptionChainTable from '../components/OptionChainTable.jsx';
import StraddleCalculator from '../components/StraddleCalculator.jsx';
import DataSourceNotice from '../components/DataSourceNotice.jsx';
import { findAtmPair, formatExpiry, formatRaw } from '../utils/optionChain.js';

// Sample chains keyed by expiry. Only 20261208 was captured.
const chainsByExpiry = { [sample.chain.expiry]: sample.chain };
const expiries = sample.chain.all_expiries;

export default function Dashboard() {
  const [expiry, setExpiry] = useState(expiries[0]);
  const chain = chainsByExpiry[expiry] ?? null;
  const { call, put } = findAtmPair(chain);

  return (
    <main className="container">
      <Header />
      <DataSourceNotice />

      <ExpirySelector expiries={expiries} selected={expiry} onChange={setExpiry} />

      {chain ? (
        <>
          <dl className="cards">
            <SummaryCard label="Underlying" value={chain.asset} />
            <SummaryCard label="Exchange" value={chain.exchange} />
            <SummaryCard label="Expiry" value={formatExpiry(chain.expiry)} />
            <SummaryCard label="ATM strike" value={formatRaw(chain.atm)} />
            <SummaryCard label="Current price" value={formatRaw(chain.cp)} />
          </dl>
          <OptionChainTable chain={chain} />
          <StraddleCalculator call={call} put={put} />
        </>
      ) : (
        <p className="empty" role="status">
          No sample chain is available for {formatExpiry(expiry)}. Only the{' '}
          {formatExpiry(sample.chain.expiry)} expiry was captured in the assessment snapshot.
        </p>
      )}
    </main>
  );
}
