import Link from "next/link";

export default function DemoRunbookPage() {
  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Demo Runbook</h1>
          <p>
            Use the flagship studies and scenario names below to walk through ClinSpace v0.2
            as a feasibility assessment workspace rather than a generic forecast demo.
          </p>
        </div>
        <aside className="panel hero__aside">
          <h2>Suggested Order</h2>
          <p>Studies list → flagship study → feasibility home → documents → program → sites → blockers → governance → handoff → forecast.</p>
          <div className="link-list">
            <Link href="/studies">Open Studies</Link>
          </div>
        </aside>
      </section>

      <section className="content-grid">
        <section className="panel">
          <h2>Flagship Studies</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Study</th>
                <th>Use In Demo</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>NCT00000002 — Synthetic NSCLC Study</td>
                <td>Primary feasibility workflow demo with blockers, gates, and site recommendations.</td>
              </tr>
              <tr>
                <td>NCT00000001 — Synthetic Glioblastoma Study</td>
                <td>Fallback mock walkthrough for the original vertical slice.</td>
              </tr>
              <tr>
                <td>NCT00000003 — Synthetic Immunology Study</td>
                <td>Secondary scenario and completed-study reference.</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Scenario Names</h2>
          <div className="stack">
            <div className="stack-card">
              <h3>Baseline</h3>
              <p>Default planning scenario for each study.</p>
            </div>
            <div className="stack-card">
              <h3>Conservative</h3>
              <p>Slower startup, lower effective enrollment, higher operational drag.</p>
            </div>
            <div className="stack-card">
              <h3>Aggressive</h3>
              <p>Higher site activation and stronger enrollment assumptions for decision comparison.</p>
            </div>
          </div>
        </section>
      </section>
    </>
  );
}
