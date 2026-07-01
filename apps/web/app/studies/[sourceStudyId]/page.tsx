import Link from "next/link";
import { notFound } from "next/navigation";
import { getStudyDetailSnapshot } from "@/lib/study-service";

function statusBadge(status: string | null) {
  if (status === "active") return "badge badge--active";
  if (status === "completed") return "badge badge--warning";
  if (status === "stopped") return "badge badge--error";
  return "badge";
}

export default async function StudyDetailPage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const detail = await getStudyDetailSnapshot(sourceStudyId);

  if (!detail) {
    notFound();
  }

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>{detail.study.briefTitle ?? detail.study.sourceStudyId}</h1>
          <p>{detail.study.officialTitle ?? "No official title available."}</p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">NCT ID</span>
              <span className="metric__value" style={{ fontSize: "1.1rem" }}>{detail.study.nctId ?? "—"}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Enrollment Target</span>
              <span className="metric__value">{detail.study.enrollmentTarget ?? 0}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Complexity</span>
              <span className="metric__value">{detail.study.protocolComplexityScore ?? "—"}</span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Study State</h2>
          <p>
            <span className={statusBadge(detail.study.statusStandardized)}>
              {detail.study.statusStandardized}
            </span>
          </p>
          <p>Phase: {detail.study.phaseStandardized ?? "—"}</p>
          <p>Sponsor: {detail.study.sponsorName ?? "—"}</p>
          <p>Source: {detail.source}</p>
          <div className="link-list">
            <Link href="/studies">Back to Studies</Link>
            <Link href={`/studies/${detail.study.sourceStudyId}/feasibility`}>Open Feasibility Workspace</Link>
            <Link href={`/studies/${detail.study.sourceStudyId}/workspace`}>Open Study Workspace</Link>
            <Link href={`/studies/${detail.study.sourceStudyId}/forecast`}>Open Forecast</Link>
            <Link href={`/studies/${detail.study.sourceStudyId}/scenarios`}>Open Scenarios</Link>
            <Link href={`/api/studies/${detail.study.sourceStudyId}`}>Inspect Study Detail API</Link>
          </div>
        </aside>
      </section>

      <section className="content-grid">
        <section className="panel">
          <h2>Site Footprint</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Facility</th>
                <th>City</th>
                <th>Country</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {detail.sites.map((site) => (
                <tr key={`${detail.study.sourceStudyId}-${site.facilityName}-${site.countryName}`}>
                  <td>{site.facilityName ?? "—"}</td>
                  <td>{site.city ?? "—"}</td>
                  <td>{site.countryName ?? site.countryCode ?? "—"}</td>
                  <td>
                    <span className={statusBadge(site.siteStatus)}>{site.siteStatus ?? "unknown"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Study Facts</h2>
          <div className="stack">
            <div className="stack-card">
              <h3>Study Type</h3>
              <p>{detail.study.studyType ?? "—"}</p>
            </div>
            <div className="stack-card">
              <h3>Sponsor Class</h3>
              <p>{detail.study.sponsorClass ?? "—"}</p>
            </div>
            <div className="stack-card">
              <h3>Operational Readiness</h3>
              <p>
                This page is the first live bridge from normalized registry data
                into a study-facing product surface. Next layers are study
                assumptions, forecasts, and scenario comparison.
              </p>
            </div>
          </div>
        </section>
      </section>
    </>
  );
}
