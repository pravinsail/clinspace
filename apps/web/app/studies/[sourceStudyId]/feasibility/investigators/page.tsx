import { FeasibilityNav } from "../_components";
import { getInvestigatorRankingForStudy } from "@/lib/portfolio/service";

function experienceBadge(score: number) {
  if (score >= 60) return "badge badge--active";
  if (score >= 30) return "badge badge--warning";
  return "badge";
}

export default async function FeasibilityInvestigatorsPage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const { investigators, source } = await getInvestigatorRankingForStudy(sourceStudyId);
  const isMock = source === "mock";

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Investigator Ranking</h1>
          <p>
            Investigators are a first-class entity (<code>investigator_master</code>), decoupled
            from the free-text PI fields on the site record, so trial history and sponsor
            relationships can be tracked and ranked independently of any single study.
          </p>
          <div className={isMock ? "callout callout--warn" : "callout callout--accent"} style={{ marginTop: 18 }}>
            <strong>Data source: {source}</strong>
            <p>
              {isMock
                ? "Rendering typed mock data — no live database configured."
                : "Reading clinspace.investigator_master joined to clinspace.site_master for this study."}
            </p>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Navigation</h2>
          <FeasibilityNav sourceStudyId={sourceStudyId} />
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Investigators for this Study</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Investigator</th>
              <th>Specialty</th>
              <th>Site</th>
              <th>Country</th>
              <th>Prior Trials</th>
              <th>Prior Sponsor Relationships</th>
              <th>Experience Score</th>
            </tr>
          </thead>
          <tbody>
            {investigators.map((row) => (
              <tr key={row.investigator.investigatorId}>
                <td>
                  <strong>{row.investigator.fullName}</strong>
                </td>
                <td>{row.investigator.specialty ?? "—"}</td>
                <td>{row.facilityName}</td>
                <td>{row.country}</td>
                <td style={{ fontFamily: "monospace" }}>{row.investigator.priorTrialCount}</td>
                <td style={{ fontFamily: "monospace" }}>{row.investigator.sponsorRelationshipCount}</td>
                <td>
                  <span className={experienceBadge(row.experienceScore)}>{row.experienceScore}</span>
                </td>
              </tr>
            ))}
            {investigators.length === 0 && (
              <tr>
                <td colSpan={7} style={{ color: "var(--muted)" }}>
                  No investigators on file for this study yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
