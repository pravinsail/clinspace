import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { recordGovernanceDecisionAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import type { GovernanceDecision, GovernanceStatus } from "@/lib/feasibility/types";

const GOVERNANCE_STATUSES: GovernanceStatus[] = [
  "Pending",
  "Approved",
  "Conditional",
  "Deferred",
  "Rejected"
];

function statusClass(status: GovernanceStatus) {
  if (status === "Approved") return "badge badge--active";
  if (status === "Conditional") return "badge badge--warning";
  if (status === "Deferred") return "badge badge--warning";
  if (status === "Rejected") return "badge badge--error";
  return "badge";
}

export default async function FeasibilityGovernancePage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    notFound();
  }

  const canWrite = isDatabaseConfigured();
  const recordAction = recordGovernanceDecisionAction.bind(null, sourceStudyId);

  const approvedCount = snapshot.governance.filter((g) => g.decisionStatus === "Approved").length;
  const pendingCount = snapshot.governance.filter((g) => g.decisionStatus === "Pending").length;
  const deferredCount = snapshot.governance.filter(
    (g) => g.decisionStatus === "Deferred" || g.decisionStatus === "Rejected"
  ).length;

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Governance Decisions</h1>
          <p>Decision status, rationale, conditions, and approval trail for the assessment.</p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Approved</span>
              <span className="metric__value">{approvedCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Pending</span>
              <span className="metric__value">{pendingCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Deferred / Rejected</span>
              <span className="metric__value">{deferredCount}</span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Navigation</h2>
          <FeasibilityNav sourceStudyId={sourceStudyId} />
        </aside>
      </section>

      {!canWrite && (
        <div style={{ padding: "12px 20px", background: "rgba(255,200,100,0.15)", border: "1px solid var(--warn)", borderRadius: 14, marginBottom: 4, fontSize: "0.88rem" }}>
          Running in mock mode — governance decisions require a live database connection.
        </div>
      )}

      <section className="panel hero__copy">
        <h2>Decision Log</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Decision For</th>
              <th>Type</th>
              <th>Status</th>
              <th>Approved By</th>
              <th>Date</th>
              <th>Rationale</th>
              <th>Conditions</th>
              {canWrite && <th>Update Status</th>}
            </tr>
          </thead>
          <tbody>
            {snapshot.governance.map((item) => (
              <tr key={item.decisionId}>
                <td><strong>{item.decisionFor}</strong></td>
                <td>{item.decisionType}</td>
                <td><span className={statusClass(item.decisionStatus)}>{item.decisionStatus}</span></td>
                <td>{item.approvedBy ?? "—"}</td>
                <td>{item.decisionDate ? new Date(item.decisionDate).toLocaleDateString() : "—"}</td>
                <td style={{ fontSize: "0.85rem" }}>{item.decisionRationale ?? "—"}</td>
                <td style={{ fontSize: "0.85rem" }}>{item.conditions ?? "—"}</td>
                {canWrite && (
                  <td>
                    <form action={recordAction} className="inline-form">
                      <input type="hidden" name="assessmentId" value={item.assessmentId} />
                      <input type="hidden" name="decisionId" value={item.decisionId} />
                      <select name="decisionStatus" defaultValue={item.decisionStatus}>
                        {GOVERNANCE_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button type="submit" className="button-secondary" style={{ padding: "6px 12px" }}>
                        Save
                      </button>
                    </form>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {canWrite && (
        <section className="panel hero__copy">
          <h2>Record New Decision</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginTop: 4 }}>
            Use this form to record a formal governance decision for a new stage.
          </p>
          <form action={recordAction} className="workspace-form" style={{ maxWidth: 560 }}>
            <input type="hidden" name="assessmentId" value={snapshot.assessment.assessmentId} />
            <div className="workspace-grid">
              <label className="field">
                <span>Decision For</span>
                <input name="decisionFor" placeholder="e.g. Site selection" required />
              </label>
              <label className="field">
                <span>Decision Type</span>
                <select name="decisionType">
                  <option value="Intake">Intake</option>
                  <option value="Program">Program review</option>
                  <option value="Site selection">Site selection</option>
                  <option value="Final approval">Final approval</option>
                  <option value="Review">Review</option>
                </select>
              </label>
              <label className="field">
                <span>Status</span>
                <select name="decisionStatus">
                  {GOVERNANCE_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Approved By</span>
                <input name="approvedBy" placeholder="Name / role" />
              </label>
            </div>
            <label className="field">
              <span>Rationale</span>
              <textarea name="decisionRationale" rows={3} placeholder="Decision rationale..." required />
            </label>
            <label className="field">
              <span>Conditions (optional)</span>
              <input name="conditions" placeholder="Conditions attached to this decision..." />
            </label>
            <button type="submit" className="button-primary">Record Decision</button>
          </form>
        </section>
      )}
    </>
  );
}
