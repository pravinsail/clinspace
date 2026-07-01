import Link from "next/link";
import { getStudySnapshot } from "@/lib/study-service";

function statusBadge(status: string | null) {
  if (status === "active") return "badge badge--active";
  if (status === "completed") return "badge badge--warning";
  if (status === "stopped") return "badge badge--error";
  return "badge";
}

export default async function StudiesPage() {
  const snapshot = await getStudySnapshot();
  const isMock = snapshot.source === "mock";

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <p className="eyebrow">Study list</p>
          <h1>Study Overview</h1>
          <p>
            This is the main list of studies available in the product. Open a study from here to get into
            feasibility, planning, forecast, and scenario workflows.
          </p>
          <div className={isMock ? "callout callout--error" : "callout callout--accent"} style={{ marginTop: 18 }}>
            <strong>{isMock ? "Live created data is not currently visible" : "Live study data is visible"}</strong>
            <p>
              {isMock
                ? "The app is currently rendering mock fallback data. If you recently created a study, it will not show up here until the database connection is configured and queries succeed."
                : "This page is reading from the database-backed study marts. Newly created studies should appear here and become clickable entry points into the rest of the app."}
            </p>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>What to do next</h2>
          <div className="stack">
            <div className="stack-card">
              <h3>1. Pick a study</h3>
              <p>Start with an active study if you want to work through a live operational path.</p>
            </div>
            <div className="stack-card">
              <h3>2. Open feasibility</h3>
              <p>The feasibility dashboard now tells you the next action and where to click next.</p>
            </div>
          </div>
          <h2 style={{ marginTop: 12 }}>Source</h2>
          <p>
            Data source: <strong>{snapshot.source}</strong>
          </p>
          <div className="link-list">
            <Link href="/api/studies">Inspect Studies API</Link>
          </div>
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Live Studies</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Study</th>
              <th>Status</th>
              <th>Phase</th>
              <th>Enrollment</th>
              <th>Sites</th>
              <th>Countries</th>
              <th>Complexity</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.studies.map((study) => (
              <tr key={study.sourceStudyId}>
                <td>
                  <Link href={`/studies/${study.sourceStudyId}`}>
                    <strong>{study.briefTitle ?? study.sourceStudyId}</strong>
                  </Link>
                  <div>{study.nctId}</div>
                </td>
                <td>
                  <span className={statusBadge(study.statusStandardized)}>{study.statusStandardized}</span>
                </td>
                <td>{study.phaseStandardized}</td>
                <td>{study.enrollmentTarget ?? "—"}</td>
                <td>{study.siteCount}</td>
                <td>{study.countryCount}</td>
                <td>{study.protocolComplexityScore ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
