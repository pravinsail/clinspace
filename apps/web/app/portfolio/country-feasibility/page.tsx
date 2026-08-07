import Link from "next/link";
import { getPortfolioCountryFeasibility } from "@/lib/portfolio/service";
import type { CountryTier } from "@/lib/portfolio/types";

function tierBadge(tier: CountryTier) {
  if (tier === "Tier 1") return "badge badge--active";
  if (tier === "Tier 2") return "badge badge--warning";
  if (tier === "Tier 3") return "badge badge--warning";
  return "badge badge--error";
}

function confidenceNote(confidence: "High" | "Medium" | "Low") {
  if (confidence === "High") return null;
  return <span style={{ color: "var(--muted)", fontSize: "0.72rem" }}> ({confidence.toLowerCase()} confidence)</span>;
}

export default async function CountryFeasibilityPage() {
  const { breakdowns, source } = await getPortfolioCountryFeasibility();
  const isMock = source === "mock";

  const tierCounts = (["Tier 1", "Tier 2", "Tier 3", "Tier 4"] as const).map((tier) => ({
    tier,
    count: breakdowns.filter((item) => item.tier === tier).length
  }));

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <p className="eyebrow">Portfolio</p>
          <h1>Country / Region Feasibility</h1>
          <p>
            For every study and candidate country, a weighted score out of 100 across patient
            pool, startup speed, competition burden, internal experience, external experience,
            and regulatory predictability. This is the executive ranking view: which
            countries/sites to prioritize, include with monitoring, hold as backup, or avoid.
          </p>
          <div className="metric-grid">
            {tierCounts.map((item) => (
              <div className="metric" key={item.tier}>
                <span className="metric__label">{item.tier}</span>
                <span className="metric__value">{item.count}</span>
              </div>
            ))}
          </div>
          <div className={isMock ? "callout callout--warn" : "callout callout--accent"} style={{ marginTop: 18 }}>
            <strong>Data source: {source}</strong>
            <p>
              {isMock
                ? "Rendering typed mock data. Component scores marked low-confidence use neutral placeholders where no prevalence, competition, or historical data is on file."
                : "Reading live country_feasibility_metrics, competition_index, prevalence_model, and site_master. Any component still missing a real data source falls back to a neutral placeholder and is marked with its confidence level."}
            </p>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Scoring weights</h2>
          <div className="stack">
            <div className="stack-card">
              <h3>Patient pool — 25%</h3>
              <p>Prevalence-adjusted eligible/reachable patients vs. required rate.</p>
            </div>
            <div className="stack-card">
              <h3>Startup speed — 20%</h3>
              <p>Submission-to-FPI cycle time, from study history or country reference.</p>
            </div>
            <div className="stack-card">
              <h3>Competition — 20%</h3>
              <p>Active competing trials and site overlap pressure.</p>
            </div>
          </div>
          <div className="stack" style={{ marginTop: 10 }}>
            <div className="stack-card">
              <h3>Internal experience — 15%</h3>
              <p>Comparable internal trial execution (screen-fail/dropout adjusted).</p>
            </div>
            <div className="stack-card">
              <h3>External experience — 10%</h3>
              <p>Prior sponsor experience and investigator trial history at candidate sites.</p>
            </div>
            <div className="stack-card">
              <h3>Regulatory — 10%</h3>
              <p>Country regulatory predictability reference score.</p>
            </div>
          </div>
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Country Ranking</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Study</th>
              <th>Country</th>
              <th>Patient Pool<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>25%</span></th>
              <th>Startup<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>20%</span></th>
              <th>Competition<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>20%</span></th>
              <th>Internal<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>15%</span></th>
              <th>External<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>10%</span></th>
              <th>Regulatory<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>10%</span></th>
              <th>Weighted</th>
              <th>Tier</th>
              <th>Recommendation</th>
            </tr>
          </thead>
          <tbody>
            {breakdowns.map((item) => (
              <tr key={`${item.sourceStudyId}-${item.countryCode}`}>
                <td>
                  <Link href={`/studies/${item.sourceStudyId}/feasibility`}>
                    <strong>{item.studyBriefTitle ?? item.sourceStudyId}</strong>
                  </Link>
                </td>
                <td>{item.countryName}</td>
                <td style={{ fontFamily: "monospace" }}>
                  {item.patientPool.score}
                  {confidenceNote(item.patientPool.confidence)}
                </td>
                <td style={{ fontFamily: "monospace" }}>
                  {item.startup.score}
                  {confidenceNote(item.startup.confidence)}
                </td>
                <td style={{ fontFamily: "monospace" }}>
                  {item.competition.score}
                  {confidenceNote(item.competition.confidence)}
                </td>
                <td style={{ fontFamily: "monospace" }}>
                  {item.internalExperience.score}
                  {confidenceNote(item.internalExperience.confidence)}
                </td>
                <td style={{ fontFamily: "monospace" }}>
                  {item.externalExperience.score}
                  {confidenceNote(item.externalExperience.confidence)}
                </td>
                <td style={{ fontFamily: "monospace" }}>
                  {item.regulatory.score}
                  {confidenceNote(item.regulatory.confidence)}
                </td>
                <td style={{ fontFamily: "monospace", fontWeight: "bold" }}>{item.weightedTotal}</td>
                <td>
                  <span className={tierBadge(item.tier)}>{item.tier}</span>
                </td>
                <td style={{ fontSize: "0.85rem" }}>{item.recommendation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel hero__copy">
        <h2>Top Risks</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Study</th>
              <th>Country</th>
              <th>Lowest-scoring driver</th>
            </tr>
          </thead>
          <tbody>
            {breakdowns
              .filter((item) => item.topRisk)
              .map((item) => (
                <tr key={`risk-${item.sourceStudyId}-${item.countryCode}`}>
                  <td>{item.studyBriefTitle ?? item.sourceStudyId}</td>
                  <td>{item.countryName}</td>
                  <td style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{item.topRisk}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>

      <section className="panel hero__copy">
        <h2>Tier Guide</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Score</th>
              <th>Tier</th>
              <th>Meaning</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>80 – 100</td><td><span className="badge badge--active">Tier 1</span></td><td>Strong feasibility</td><td>Prioritize for startup</td></tr>
            <tr><td>65 – 79</td><td><span className="badge badge--warning">Tier 2</span></td><td>Feasible with some risk</td><td>Include, monitor risk</td></tr>
            <tr><td>50 – 64</td><td><span className="badge badge--warning">Tier 3</span></td><td>Possible but weak</td><td>Backup or limited site count</td></tr>
            <tr><td>&lt; 50</td><td><span className="badge badge--error">Tier 4</span></td><td>Poor feasibility</td><td>Avoid unless strategic reason</td></tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
