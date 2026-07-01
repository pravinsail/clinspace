import Link from "next/link";
import type { Route } from "next";
import { notFound } from "next/navigation";
import { FeasibilityNav } from "./_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import type { GateDecision, Recommendation } from "@/lib/feasibility/types";

function gateBadge(value: boolean | GateDecision) {
  if (value === true) return "badge badge--active";
  if (value === "Conditional") return "badge badge--warning";
  return "badge badge--error";
}

function gateLabel(value: boolean | GateDecision) {
  if (value === true) return "Pass";
  if (value === false) return "Fail";
  return value;
}

function recBadge(rec: Recommendation) {
  if (rec === "Select") return "badge badge--active";
  if (rec === "Consider with mitigation" || rec === "Further review") return "badge badge--warning";
  return "badge badge--error";
}

function statusBadge(status: string) {
  if (status === "Approved" || status === "Handed Off") return "badge badge--active";
  if (status === "In Review" || status === "Ready for Decision") return "badge badge--warning";
  if (status === "Blocked" || status === "Rejected") return "badge badge--error";
  return "badge";
}

export default async function FeasibilityWorkspacePage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    notFound();
  }

  const { readiness } = snapshot;
  const recs = readiness.siteRecommendations;

  const recCounts: Record<string, number> = {
    Select: recs.filter((r) => r.recommendation === "Select").length,
    "Consider with mitigation": recs.filter((r) => r.recommendation === "Consider with mitigation").length,
    "Further review": recs.filter((r) => r.recommendation === "Further review").length,
    "Do not select": recs.filter((r) => r.recommendation === "Do not select").length,
    "Deferred - docs incomplete": recs.filter((r) => r.recommendation === "Deferred - docs incomplete").length
  };

  const allOpen = [
    ...snapshot.blockers,
    ...snapshot.derivedBlockers.filter(
      (d) => !snapshot.blockers.some((m) => m.blockerId === d.blockerId)
    )
  ].filter((b) => b.mitigationStatus !== "Closed");

  // Next-action banner color
  const criticalOpen = allOpen.filter((b) => b.severity === "Critical").length;
  const bannerColor = criticalOpen > 0 ? "var(--error)" : allOpen.length > 0 ? "var(--warn)" : "var(--accent)";
  const bannerBg = criticalOpen > 0 ? "rgba(180,35,24,0.07)" : allOpen.length > 0 ? "rgba(180,83,9,0.07)" : "rgba(15,118,110,0.07)";
  const nextSteps = [
    {
      title: "Check the blocker list",
      description: "See the exact issues keeping this assessment from moving forward.",
      href: `/studies/${sourceStudyId}/feasibility/blockers`
    },
    {
      title: "Review missing documents",
      description: "Confirm which approvals or protocol assets are still preventing final selection.",
      href: `/studies/${sourceStudyId}/feasibility/documents`
    },
    {
      title: "Decide on sites",
      description: "Once blockers clear, move into scoring and selection with the site comparison view.",
      href: `/studies/${sourceStudyId}/feasibility/sites`
    }
  ];

  return (
    <>
      {/* Next Action Banner — most important thing on the page */}
      <div style={{ marginBottom: 16, padding: "18px 22px", borderRadius: 18, border: `1.5px solid ${bannerColor}`, background: bannerBg, display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", gap: 16 }}>
        <div>
          <div style={{ fontFamily: "sans-serif", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: bannerColor, marginBottom: 6 }}>
            Next action required
          </div>
          <div style={{ fontFamily: "sans-serif", fontSize: "1rem", fontWeight: 700, color: "var(--ink)", lineHeight: 1.4 }}>
            {readiness.nextAction}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 140 }}>
          <Link href={`/studies/${sourceStudyId}/feasibility/blockers`} style={{ display: "block", padding: "10px 16px", background: bannerColor, color: "white", borderRadius: 999, fontFamily: "sans-serif", fontWeight: 700, fontSize: "0.82rem", textAlign: "center" }}>
            View blockers →
          </Link>
          <Link href={`/studies/${sourceStudyId}/feasibility/documents`} style={{ display: "block", padding: "8px 16px", border: `1px solid ${bannerColor}`, borderRadius: 999, fontFamily: "sans-serif", fontSize: "0.78rem", textAlign: "center", color: bannerColor }}>
            Check documents →
          </Link>
        </div>
      </div>

      <section className="hero">
        <div className="panel hero__copy">
          <p className="eyebrow">Feasibility dashboard</p>
          <h1>Feasibility Assessment Workspace</h1>
          <p>
            <strong>{snapshot.assessment.assessmentName}</strong> — {snapshot.assessment.protocolNumber}{" "}
            {snapshot.assessment.protocolVersion ? `(${snapshot.assessment.protocolVersion})` : ""}
          </p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Status</span>
              <span className="metric__value">
                <span className={statusBadge(snapshot.assessment.assessmentStatus)}>
                  {snapshot.assessment.assessmentStatus}
                </span>
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Readiness</span>
              <span className="metric__value">
                <span className={statusBadge(readiness.readinessStatus)}>
                  {readiness.readinessStatus}
                </span>
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Open Blockers</span>
              <span className="metric__value" style={{ color: allOpen.length > 0 ? "var(--error)" : "inherit" }}>
                {allOpen.length}
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Target Decision</span>
              <span className="metric__value" style={{ fontSize: "0.95rem" }}>
                {snapshot.assessment.targetDecisionDate ?? "—"}
              </span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Where to go next</h2>
          <FeasibilityNav sourceStudyId={sourceStudyId} />
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
            <Link href={`/studies/${sourceStudyId}`} style={{ fontFamily: "sans-serif", fontSize: "0.8rem", color: "var(--muted)", padding: "8px 12px", border: "1px solid var(--line)", borderRadius: 10, background: "rgba(255,255,255,0.5)" }}>
              ← Back to study overview
            </Link>
            <Link href="/" style={{ fontFamily: "sans-serif", fontSize: "0.8rem", color: "var(--muted)", padding: "8px 12px", border: "1px solid var(--line)", borderRadius: 10, background: "rgba(255,255,255,0.5)" }}>
              ← Switch study
            </Link>
          </div>
        </aside>
      </section>

      {/* Gate Dashboard */}
      <section className="content-grid">
        <section className="panel">
          <h2>Gate Status</h2>
          <table className="table">
            <tbody>
              <tr>
                <th>Program Gate</th>
                <td>
                  <span className={gateBadge(readiness.programGate.gate === "Yes" ? true : readiness.programGate.gate)}>
                    {gateLabel(readiness.programGate.gate === "Yes" ? true : readiness.programGate.gate)}
                  </span>
                  <span style={{ marginLeft: 8, color: "var(--muted)", fontSize: "0.85rem" }}>
                    score {readiness.programGate.weightedScore} / 5
                  </span>
                </td>
              </tr>
              <tr>
                <th>Protocol Gate</th>
                <td>
                  <span className={gateBadge(readiness.documentGate.protocolGate)}>
                    {gateLabel(readiness.documentGate.protocolGate)}
                  </span>
                  {!readiness.documentGate.protocolGate && (
                    <span style={{ marginLeft: 8, color: "var(--error)", fontSize: "0.82rem" }}>
                      Missing: {readiness.documentGate.protocolMissing.join(", ")}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <th>Final Selection Gate</th>
                <td>
                  <span className={gateBadge(readiness.documentGate.finalSelectionGate)}>
                    {gateLabel(readiness.documentGate.finalSelectionGate)}
                  </span>
                  {!readiness.documentGate.finalSelectionGate && (
                    <span style={{ marginLeft: 8, color: "var(--error)", fontSize: "0.82rem" }}>
                      Missing: {readiness.documentGate.finalSelectionMissing.join(", ")}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <th>Blocker Gate</th>
                <td>
                  <span className={allOpen.length === 0 ? "badge badge--active" : "badge badge--error"}>
                    {allOpen.length === 0 ? "Clear" : `${allOpen.length} open`}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>What happens next</h2>
          <div className="journey-list" style={{ marginTop: 8 }}>
            {nextSteps.map((step, index) => (
              <div key={step.href} className={index === 0 ? "journey-card journey-card--current" : "journey-card"}>
                <h3>{index + 1}. {step.title}</h3>
                <p>{step.description}</p>
                <div className="link-list" style={{ marginTop: 10 }}>
                  <Link href={step.href as Route}>Open {step.title.toLowerCase()} →</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </section>

      {/* Top Blockers + Top Sites */}
      <section className="content-grid">
        <section className="panel">
          <h2>Top Open Blockers</h2>
          {allOpen.length === 0 ? (
            <p style={{ color: "var(--muted)", marginTop: 12, fontSize: "0.9rem" }}>No open blockers.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Type</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {allOpen.slice(0, 5).map((blocker) => (
                  <tr key={blocker.blockerId}>
                    <td>
                      <span className={blocker.severity === "Critical" ? "badge badge--error" : "badge badge--warning"}>
                        {blocker.severity}
                      </span>
                    </td>
                    <td>{blocker.blockerType}</td>
                    <td>{blocker.blockerReason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="link-list" style={{ marginTop: 12 }}>
            <Link href={`/studies/${sourceStudyId}/feasibility/blockers`}>View all blockers →</Link>
          </div>
        </section>

        <section className="panel">
          <h2>Site Recommendation Mix</h2>
          <div className="mini-chart" style={{ marginTop: 8 }}>
            {Object.entries(recCounts).map(([label, count]) => {
              const pct = recs.length > 0 ? Math.round((count / recs.length) * 100) : 0;
              return (
                <div key={label} className="mini-chart__row">
                  <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                    {label.split(" ")[0]}
                  </span>
                  <div style={{ background: "var(--line)", borderRadius: 999, height: 10, overflow: "hidden" }}>
                    <div className="mini-chart__bar" style={{ width: `${pct}%`, height: "100%" }} />
                  </div>
                  <span style={{ fontSize: "0.82rem", fontFamily: "monospace" }}>
                    {count} / {recs.length}
                  </span>
                </div>
              );
            })}
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Site</th>
                <th>Score</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {recs.slice(0, 5).map((site) => (
                <tr key={site.siteId}>
                  <td>{site.facilityName}</td>
                  <td style={{ fontFamily: "monospace" }}>{site.weightedScore.toFixed(2)}</td>
                  <td>
                    <span className={recBadge(site.recommendation)}>{site.recommendation}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="link-list" style={{ marginTop: 12 }}>
            <Link href={`/studies/${sourceStudyId}/feasibility/sites`}>View full site scores →</Link>
          </div>
        </section>
      </section>

      {/* Assessment meta */}
      <section className="panel hero__copy">
        <h2>Assessment Details</h2>
        <table className="table">
          <tbody>
            <tr><th>Assessment ID</th><td style={{ fontFamily: "monospace", fontSize: "0.82rem" }}>{snapshot.assessment.assessmentId}</td></tr>
            <tr><th>Protocol</th><td>{snapshot.assessment.protocolNumber} {snapshot.assessment.protocolVersion ?? ""}</td></tr>
            <tr><th>Scope</th><td>{snapshot.assessment.assessmentScope}</td></tr>
            <tr><th>Requested By</th><td>{snapshot.assessment.requestedBy}</td></tr>
            <tr><th>Owner</th><td>{snapshot.assessment.assessmentOwner}</td></tr>
            <tr><th>Created</th><td>{new Date(snapshot.assessment.createdAt).toLocaleDateString()}</td></tr>
            <tr><th>Last Updated</th><td>{new Date(snapshot.assessment.updatedAt).toLocaleDateString()}</td></tr>
            <tr><th>Data Source</th><td>{snapshot.source}</td></tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
