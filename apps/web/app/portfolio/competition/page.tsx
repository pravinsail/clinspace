import Link from "next/link";
import { getCompetitionHeatmap } from "@/lib/portfolio/service";

function pressureBadge(score: number) {
  if (score >= 65) return "badge badge--error";
  if (score >= 35) return "badge badge--warning";
  return "badge badge--active";
}

function pressureLabel(score: number) {
  if (score >= 65) return "High";
  if (score >= 35) return "Medium";
  return "Low";
}

function sourceBadge(computedFrom: "ingested_marts" | "manual" | "assumed") {
  if (computedFrom === "ingested_marts") return "badge badge--active";
  if (computedFrom === "manual") return "badge badge--warning";
  return "badge";
}

export default async function CompetitionHeatmapPage() {
  const { rows, source } = await getCompetitionHeatmap();
  const isMock = source === "mock";

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <p className="eyebrow">Portfolio</p>
          <h1>Competition Heatmap</h1>
          <p>
            Active and planned competing trials by study and country. `ingested_marts` rows are
            computed directly from ClinicalTrials.gov data already ingested into this workspace
            (same country, active status) — everything else is a manual or assumed placeholder
            until real competitive intelligence replaces it.
          </p>
          <div className={isMock ? "callout callout--warn" : "callout callout--accent"} style={{ marginTop: 18 }}>
            <strong>Data source: {source}</strong>
            <p>
              {isMock
                ? "Rendering typed mock data — no live database configured."
                : "Reading clinspace.competition_index, falling back to a same-country/active-status count computed from the ingested ClinicalTrials.gov marts where no explicit row exists."}
            </p>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Reading this heatmap</h2>
          <div className="stack">
            <div className="stack-card">
              <h3>Pressure score</h3>
              <p>0-100, higher means more competitive pressure for the same patient pool.</p>
            </div>
            <div className="stack-card">
              <h3>Computed from</h3>
              <p>
                <span className="badge badge--active" style={{ marginRight: 6 }}>ingested_marts</span>
                real, derived from ingested public data.
              </p>
              <p>
                <span className="badge badge--warning" style={{ marginRight: 6 }}>manual</span>
                entered by a reviewer.
              </p>
              <p>
                <span className="badge" style={{ marginRight: 6 }}>assumed</span>
                placeholder pending real competitive intelligence.
              </p>
            </div>
          </div>
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Competition by Study &amp; Country</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Study</th>
              <th>Country</th>
              <th>Active Competing Trials</th>
              <th>Same-Mechanism</th>
              <th>Site Overlap (est.)</th>
              <th>Pressure</th>
              <th>Computed From</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.sourceStudyId}-${row.countryCode}`}>
                <td>
                  <Link href={`/studies/${row.sourceStudyId}/feasibility`}>
                    <strong>{row.studyBriefTitle ?? row.sourceStudyId}</strong>
                  </Link>
                </td>
                <td>{row.countryName}</td>
                <td style={{ fontFamily: "monospace" }}>{row.competition.activeCompetingTrials}</td>
                <td style={{ fontFamily: "monospace" }}>{row.competition.sameMechanismTrials}</td>
                <td style={{ fontFamily: "monospace" }}>{row.competition.sameSiteOverlapEstimate}</td>
                <td>
                  <span className={pressureBadge(row.competition.pressureScore)}>
                    {row.competition.pressureScore} · {pressureLabel(row.competition.pressureScore)}
                  </span>
                </td>
                <td>
                  <span className={sourceBadge(row.competition.computedFrom)}>{row.competition.computedFrom}</span>
                </td>
                <td style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{row.competition.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
