import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenarioListSnapshot } from "@/lib/scenario-service";

export default async function StudyScenariosPage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const snapshot = await getScenarioListSnapshot(sourceStudyId);

  if (!snapshot) {
    notFound();
  }

  const leftScenario = snapshot.scenarios[0];
  const rightScenario =
    snapshot.scenarios.find((scenario) => scenario.scenarioName !== leftScenario?.scenarioName) ??
    snapshot.scenarios[0];

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Scenario Library</h1>
          <p>
            Persisted study scenarios for {snapshot.study.briefTitle ?? snapshot.study.sourceStudyId}.
            This is the first step toward explicit baseline vs revised planning.
          </p>
        </div>
        <aside className="panel hero__aside">
          <h2>Source</h2>
          <p>{snapshot.source}</p>
          <div className="link-list">
            <Link href={`/studies/${sourceStudyId}`}>Back to Study</Link>
            <Link href={`/api/studies/${sourceStudyId}/scenarios`}>Inspect Scenarios API</Link>
          </div>
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Saved Scenarios</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Sites</th>
              <th>Countries</th>
              <th>Recruitment Months</th>
              <th>Monthly Enrollment</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.scenarios.map((scenario) => (
              <tr key={scenario.id ?? scenario.scenarioName}>
                <td>{scenario.scenarioName}</td>
                <td>{scenario.plannedSiteCount ?? "—"}</td>
                <td>{scenario.plannedCountryCount ?? "—"}</td>
                <td>{scenario.recruitmentMonths ?? "—"}</td>
                <td>{scenario.monthlyEnrollmentTarget ?? "—"}</td>
                <td>{scenario.updatedAt ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel hero__copy">
        <h2>Compare Scenarios</h2>
        <div className="link-list">
          {leftScenario && rightScenario ? (
            <Link
              href={`/studies/${sourceStudyId}/scenarios/compare?left=${encodeURIComponent(leftScenario.scenarioName)}&right=${encodeURIComponent(rightScenario.scenarioName)}`}
            >
              {leftScenario.scenarioName} vs {rightScenario.scenarioName}
            </Link>
          ) : (
            <p>No scenarios are available to compare yet.</p>
          )}
        </div>
      </section>
    </>
  );
}
