import Link from "next/link";
import { getConfiguredDataMode } from "@/lib/data-mode";
import { getStudySnapshot } from "@/lib/study-service";

const STUDY_CONTEXT: Record<string, { tag: string; summary: string; bestFor: string }> = {
  NCT00000002: {
    tag: "Best first walkthrough",
    summary: "Active feasibility review with blockers, conditional decisions, and enough site detail to understand what happens next.",
    bestFor: "Open this first if you want the clearest guided path."
  },
  NCT00000001: {
    tag: "Problem case",
    summary: "Early-stage assessment with major feasibility gaps and a poor enrollment outlook.",
    bestFor: "Use this to see what a failing study looks like."
  },
  NCT00000003: {
    tag: "Completed example",
    summary: "Green end-state with approvals complete and handoff accepted.",
    bestFor: "Use this after AURORA-201 to compare against a finished workflow."
  }
};

const ORDER = ["NCT00000002", "NCT00000001", "NCT00000003"];

function sourceCallout(source: "mock" | "database", mode: ReturnType<typeof getConfiguredDataMode>) {
  if (source === "database") {
    return {
      className: "callout callout--accent",
      title: "Live records are visible",
      body: mode === "Hybrid Demo"
        ? "This screen is reading from the database, but some deeper surfaces may still blend demo logic. If you created new studies and they appear here, the live path is working."
        : "This screen is reading from the database. Newly created studies should appear in the study list and become the main entry point into the workflow."
    };
  }

  return {
    className: "callout callout--error",
    title: "You are viewing demo data",
    body: "Created records will not appear while the app is in mock mode. Configure DATABASE_URL or restore the database connection to make live study data visible in the UI."
  };
}

export default async function HomePage() {
  const snapshot = await getStudySnapshot();
  const mode = getConfiguredDataMode();
  const ordered = ORDER.map((id) => snapshot.studies.find((s) => s.sourceStudyId === id)).filter(Boolean) as typeof snapshot.studies;
  const liveStudyCount = snapshot.studies.length;
  const activeCount = snapshot.studies.filter((study) => study.statusStandardized === "active").length;
  const completedCount = snapshot.studies.filter((study) => study.statusStandardized === "completed").length;
  const callout = sourceCallout(snapshot.source, mode);

  return (
    <>
      <section className="dashboard-grid">
        <section className="panel hero__copy">
          <p className="eyebrow">User Entry Point</p>
          <h1>Open the app and land on work you can act on.</h1>
          <p>
            ClinSpace now starts with a dashboard view instead of a documentation-style walkthrough.
            Pick an active study, see whether you are in live or demo mode, and follow a short path from
            first open to the next decision.
          </p>

          <div className="action-strip">
            <div className="action-card">
              <span className="action-card__step">Step 1</span>
              <h3>Check data mode</h3>
              <p>Confirm whether the studies below come from the database or mock fallback before you trust what you see.</p>
              <a href="#data-status">See data status</a>
            </div>
            <div className="action-card">
              <span className="action-card__step">Step 2</span>
              <h3>Open one study</h3>
              <p>Start with AURORA-201 for the clearest “what should I do next?” flow and the most complete assessment story.</p>
              <Link href="/studies/NCT00000002/feasibility">Open AURORA-201</Link>
            </div>
            <div className="action-card">
              <span className="action-card__step">Step 3</span>
              <h3>Follow the guided path</h3>
              <p>The feasibility workspace now shows the current step, the next destination, and what outcome each section unlocks.</p>
              <Link href="/studies">Browse studies</Link>
            </div>
          </div>
        </section>

        <aside className="panel hero__aside" id="data-status">
          <h2>Data status</h2>
          <div className={callout.className}>
            <strong>{callout.title}</strong>
            <p>{callout.body}</p>
          </div>
          <div className="stack">
            <div className="stack-card">
              <h3>Current mode</h3>
              <p>{mode}</p>
            </div>
            <div className="stack-card">
              <h3>Studies loaded</h3>
              <p>{liveStudyCount} studies available on this entry screen.</p>
            </div>
            <div className="stack-card">
              <h3>What happens next</h3>
              <p>Open a study, review the guided next action at the top of the feasibility dashboard, then jump directly to the blocking section.</p>
            </div>
          </div>
        </aside>
      </section>

      <section className="summary-grid">
        <section className="panel hero__copy">
          <h2>Portfolio snapshot</h2>
          <div className="metric-grid" style={{ marginTop: 0 }}>
            <div className="metric">
              <span className="metric__label">Total studies</span>
              <span className="metric__value">{liveStudyCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Active</span>
              <span className="metric__value">{activeCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Completed</span>
              <span className="metric__value">{completedCount}</span>
            </div>
          </div>
        </section>

        <section className="panel hero__aside">
          <h2>Recommended path</h2>
          <div className="journey-list" style={{ marginTop: 8 }}>
            <div className="journey-card journey-card--current">
              <h3>1. Start in feasibility</h3>
              <p>Open AURORA-201 and use the top banner to jump straight to the blocking work.</p>
            </div>
            <div className="journey-card">
              <h3>2. Clear the reason it is blocked</h3>
              <p>Review documents and blockers first. Those two sections explain why the study is not moving forward yet.</p>
            </div>
            <div className="journey-card">
              <h3>3. Compare against a finished case</h3>
              <p>Switch to HARMONY-301 after that to see the same flow in a completed, green state.</p>
            </div>
          </div>
        </section>
      </section>

      <section className="panel hero__copy">
        <h2>Studies you can open now</h2>
        <p style={{ marginBottom: 18 }}>
          These cards are the main entry points into the app. Each one tells you why you would open it and what you should expect to see.
        </p>

        <div className="study-list">
          {ordered.map((study) => {
            const ctx = STUDY_CONTEXT[study.sourceStudyId];

            return (
              <article className="study-card" key={study.sourceStudyId}>
                <div className="study-card__top">
                  <div>
                    <p className="eyebrow" style={{ marginBottom: 8 }}>{ctx?.tag}</p>
                    <h3>{study.briefTitle ?? study.sourceStudyId}</h3>
                    <p>{ctx?.summary}</p>
                  </div>
                  <span className="badge badge--active">{snapshot.source}</span>
                </div>

                <div className="study-card__kpis">
                  <div className="study-card__kpi">
                    <span>Status</span>
                    <strong>{study.statusStandardized ?? "unknown"}</strong>
                  </div>
                  <div className="study-card__kpi">
                    <span>Enrollment</span>
                    <strong>{study.enrollmentTarget ?? "—"}</strong>
                  </div>
                  <div className="study-card__kpi">
                    <span>Sites</span>
                    <strong>{study.siteCount}</strong>
                  </div>
                  <div className="study-card__kpi">
                    <span>Complexity</span>
                    <strong>{study.protocolComplexityScore ?? "—"}</strong>
                  </div>
                </div>

                <div className="callout callout--warn">
                  <strong>Why open this</strong>
                  <p>{ctx?.bestFor}</p>
                </div>

                <div className="study-card__actions">
                  <Link href={`/studies/${study.sourceStudyId}/feasibility`}>Open feasibility workspace</Link>
                  <Link href={`/studies/${study.sourceStudyId}`}>Open study overview</Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
