import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenarioComparisonSnapshot, getScenarioListSnapshot } from "@/lib/scenario-service";

type ComparisonSnapshot = NonNullable<Awaited<ReturnType<typeof getScenarioComparisonSnapshot>>>;
type ComparisonSide = ComparisonSnapshot["left"];

function completionLabel(snapshot: ComparisonSide) {
  return snapshot.forecast.scenarios.find((item) => item.scenario === "base")?.projectedCompletionLabel ?? "—";
}

function monthlyTarget(snapshot: ComparisonSide) {
  return snapshot.forecast.scenarios.find((item) => item.scenario === "base")?.effectiveMonthlyEnrollment ?? 0;
}

export default async function ScenarioComparisonPage({
  params,
  searchParams
}: {
  params: Promise<{ sourceStudyId: string }>;
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  const { sourceStudyId } = await params;
  const query = await searchParams;
  const left = query.left ?? undefined;
  const right = query.right ?? undefined;
  const [snapshot, scenarioList] = await Promise.all([
    getScenarioComparisonSnapshot(sourceStudyId, left, right),
    getScenarioListSnapshot(sourceStudyId)
  ]);

  if (!snapshot || !scenarioList) {
    notFound();
  }

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Scenario Comparison</h1>
          <p>
            Compare persisted planning assumptions and their forecast effect for
            {" "}
            {snapshot.study.briefTitle ?? snapshot.study.sourceStudyId}.
          </p>
        </div>
        <aside className="panel hero__aside">
          <h2>Links</h2>
          <div className="link-list">
            <Link href={`/studies/${sourceStudyId}/scenarios`}>Back to Scenario Library</Link>
            <Link
              href={`/api/studies/${sourceStudyId}/scenarios/compare?left=${encodeURIComponent(snapshot.left.workspace.scenarioName)}&right=${encodeURIComponent(snapshot.right.workspace.scenarioName)}`}
            >
              Inspect Comparison API
            </Link>
          </div>
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Pick Scenarios</h2>
        <form className="inline-form" action={`/studies/${sourceStudyId}/scenarios/compare`}>
          <select name="left" defaultValue={snapshot.left.workspace.scenarioName}>
            {scenarioList.scenarios.map((scenario) => (
              <option key={`left-${scenario.scenarioName}`} value={scenario.scenarioName}>
                {scenario.scenarioName}
              </option>
            ))}
          </select>
          <select name="right" defaultValue={snapshot.right.workspace.scenarioName}>
            {scenarioList.scenarios.map((scenario) => (
              <option key={`right-${scenario.scenarioName}`} value={scenario.scenarioName}>
                {scenario.scenarioName}
              </option>
            ))}
          </select>
          <button className="button-secondary" type="submit">Compare</button>
        </form>
      </section>

      <section className="content-grid">
        <section className="panel">
          <h2>{snapshot.left.workspace.scenarioName}</h2>
          <table className="table">
            <tbody>
              <tr><th>Planned Sites</th><td>{snapshot.left.workspace.plannedSiteCount ?? "—"}</td></tr>
              <tr><th>Recruitment Months</th><td>{snapshot.left.workspace.recruitmentMonths ?? "—"}</td></tr>
              <tr><th>Effective Monthly Enrollment</th><td>{monthlyTarget(snapshot.left)}</td></tr>
              <tr><th>Completion</th><td>{completionLabel(snapshot.left)}</td></tr>
              <tr><th>Screen-Fail Rate</th><td>{snapshot.left.workspace.screenFailRate ?? "—"}</td></tr>
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>{snapshot.right.workspace.scenarioName}</h2>
          <table className="table">
            <tbody>
              <tr><th>Planned Sites</th><td>{snapshot.right.workspace.plannedSiteCount ?? "—"}</td></tr>
              <tr><th>Recruitment Months</th><td>{snapshot.right.workspace.recruitmentMonths ?? "—"}</td></tr>
              <tr><th>Effective Monthly Enrollment</th><td>{monthlyTarget(snapshot.right)}</td></tr>
              <tr><th>Completion</th><td>{completionLabel(snapshot.right)}</td></tr>
              <tr><th>Screen-Fail Rate</th><td>{snapshot.right.workspace.screenFailRate ?? "—"}</td></tr>
            </tbody>
          </table>
        </section>
      </section>
    </>
  );
}
