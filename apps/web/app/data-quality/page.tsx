import { getDataQualitySnapshot } from "@/lib/data-quality-service";

function severityBadge(severity: "warning" | "error") {
  return severity === "error" ? "badge badge--error" : "badge badge--warning";
}

export default async function DataQualityPage() {
  const snapshot = await getDataQualitySnapshot();
  const counts = snapshot.counts;

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Data Quality Monitor</h1>
          <p>
            This page reflects the shape of the `normalization_issues` and
            `issue_summary` marts. It is currently backed by typed mock data, but
            the contract matches the dbt outputs already defined in the repo.
          </p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Total Issues</span>
              <span className="metric__value">{counts.total}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Warnings</span>
              <span className="metric__value">{counts.warning}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Errors</span>
              <span className="metric__value">{counts.error}</span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Coverage</h2>
          <p>
            Missing identifiers, unknown status mappings, unmapped countries,
            suspicious dates, and duplicate sites are the first rule set.
          </p>
        </aside>
      </section>

      <section className="content-grid">
        <section className="panel">
          <h2>Issue Summary</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Entity</th>
                <th>Severity</th>
                <th>Issue Code</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.summary.map((item) => (
                <tr key={`${item.sourceSystem}-${item.entityType}-${item.issueCode}`}>
                  <td>{item.sourceSystem}</td>
                  <td>{item.entityType}</td>
                  <td>
                    <span className={severityBadge(item.severity)}>{item.severity}</span>
                  </td>
                  <td>{item.issueCode}</td>
                  <td>{item.issueCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Recent Findings</h2>
          <div className="stack">
            {snapshot.issues.map((issue) => (
              <div className="stack-card" key={issue.issueId}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong>{issue.issueCode}</strong>
                  <span className={severityBadge(issue.severity)}>{issue.severity}</span>
                </div>
                <p>{issue.issueDetail}</p>
                <p>
                  <strong>Record:</strong> {issue.sourceRecordId}
                </p>
                <p>
                  <strong>Field:</strong> {issue.fieldName}
                </p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </>
  );
}
