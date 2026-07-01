import Link from "next/link";
import { notFound } from "next/navigation";
import { getRecruitmentForecastSnapshot } from "@/lib/forecast-service";

function scenarioTone(scenario: string) {
  if (scenario === "best") return "badge badge--active";
  if (scenario === "worst") return "badge badge--error";
  return "badge badge--warning";
}

export default async function StudyForecastPage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const snapshot = await getRecruitmentForecastSnapshot(sourceStudyId);

  if (!snapshot) {
    notFound();
  }

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Recruitment Forecast</h1>
          <p>
            Best/base/worst case recruitment forecast with country-weighted allocation
            and startup lag split into IRB, contract, and site activation.
          </p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Enrollment Target</span>
              <span className="metric__value">{snapshot.forecast.enrollmentTarget}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Decomposed Startup Days</span>
              <span className="metric__value">
                {(snapshot.workspace.irbDays ?? 0) +
                  (snapshot.workspace.contractDays ?? 0) +
                  (snapshot.workspace.siteActivationDays ?? 0)}
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Source</span>
              <span className="metric__value" style={{ fontSize: "1.1rem" }}>{snapshot.source}</span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Links</h2>
          <div className="link-list">
            <Link href={`/studies/${sourceStudyId}`}>Back to Study</Link>
            <Link href={`/studies/${sourceStudyId}/workspace`}>Edit Workspace</Link>
            <Link href={`/api/studies/${sourceStudyId}/forecast`}>Inspect Forecast API</Link>
          </div>
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Scenario Summary</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Startup Days</th>
              <th>Nominal Monthly Enrollment</th>
              <th>Effective Monthly Enrollment</th>
              <th>Completion</th>
              <th>Projected Total</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.forecast.scenarios.map((scenario) => (
              <tr key={scenario.scenario}>
                <td><span className={scenarioTone(scenario.scenario)}>{scenario.scenario}</span></td>
                <td>{scenario.startupDays}</td>
                <td>{scenario.monthlyEnrollmentTarget}</td>
                <td>{scenario.effectiveMonthlyEnrollment}</td>
                <td>{scenario.projectedCompletionLabel}</td>
                <td>{scenario.projectedTotalEnrollment}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mini-chart">
          {snapshot.forecast.scenarios.map((scenario) => {
            const width = snapshot.forecast.enrollmentTarget
              ? Math.max(8, (scenario.projectedTotalEnrollment / snapshot.forecast.enrollmentTarget) * 100)
              : 8;

            return (
              <div className="mini-chart__row" key={`${scenario.scenario}-bar`}>
                <span>{scenario.scenario}</span>
                <div className="mini-chart__bar" style={{ width: `${Math.min(width, 100)}%` }} />
                <strong>{scenario.projectedTotalEnrollment}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="content-grid">
        <section className="panel">
          <h2>Country-Weighted Mix</h2>
          <div className="stack">
            {snapshot.forecast.scenarios.map((scenario) => (
              <div className="stack-card" key={scenario.scenario}>
                <h3>{scenario.scenario}</h3>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Country</th>
                      <th>Weight</th>
                      <th>Effective Monthly Enrollment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scenario.countryMix.map((item) => (
                      <tr key={`${scenario.scenario}-${item.country}`}>
                        <td>{item.country}</td>
                        <td>{item.weight}</td>
                        <td>{item.monthlyEnrollment}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Accrual Curve</h2>
          <div className="stack">
            {snapshot.forecast.scenarios.map((scenario) => (
              <div className="stack-card" key={`${scenario.scenario}-curve`}>
                <h3>{scenario.scenario}</h3>
                <p>
                  Countries: {scenario.countryStrategy.join(", ") || "—"}.
                  Screen-adjusted monthly enrollment: {scenario.screenAdjustedMonthlyEnrollment}.
                </p>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Projected Enrollment</th>
                      <th>Cumulative</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scenario.curve.slice(0, 8).map((point) => (
                      <tr key={`${scenario.scenario}-${point.month}`}>
                        <td>{point.label}</td>
                        <td>{point.projectedEnrollment}</td>
                        <td>{point.cumulativeEnrollment}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>
      </section>
    </>
  );
}
