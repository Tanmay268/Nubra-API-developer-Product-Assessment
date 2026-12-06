export default function Header() {
  return (
    <header className="header">
      <div className="header-row">
        <h1>Nubra Option Chain Explorer</h1>
        <span className="badge">Sample Data</span>
      </div>
      <p className="muted">
        A small explorer for a saved NIFTY option-chain response from the Nubra REST API v3. It
        is an independent assessment prototype, not an official Nubra tool.
      </p>
    </header>
  );
}
