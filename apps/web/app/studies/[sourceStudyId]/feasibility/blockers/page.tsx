import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { updateBlockerStatusAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import type { FeasibilityBlocker } from "@/lib/feasibility/types";

const MITIGATION_STATUSES: FeasibilityBlocker["mitigationStatus"][] = [
  "Open",
  "Mitigation Proposed",
  "In Progress",
  "Resolved",
  "Closed"
];

function severityClass(severity: FeasibilityBlocker["severity"]) {
  if (severity === "Critical") return "badge badge--error";
  if (severity === "High") return "badge badge--warning";
  return "badge";
}

function statusClass(status: FeasibilityBlocker["mitigationStatus"]) {
  if (status === "Closed" || status === "Resolved") return "badge badge--active";
  if (status === "In Progress" || status === "Mitigation Proposed") return "badge badge--warning";
  return "badge badge--error";
}

export default async function FeasibilityBlockersPage({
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
  const updateAction = updateBlockerStatusAction.bind(null, sourceStudyId);

  const manualIds = new Set(snapshot.blockers.map((b) => b.blockerId));
  const allBlockers = [
    ...snapshot.blockers.map((b) => ({ ...b, source: "Manual" as const })),
    ...snapshot.derivedBlockers
      .filter((b) => !manualIds.has(b.blockerId))
      .map((b) => ({ ...b, source: "Rule-derived" as const }))
  ].sort((a, b) => {
    const order: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    return (order[a.severity] ?? 9) - (order[b.severity] ?? 9);
  });

  const openBlockers = allBlockers.filter((b) => b.mitigationStatus !== "Closed");
  const closedBlockers = allBlockers.filter((b) => b.mitigationStatus === "Closed");

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Blockers and Mitigation</h1>
          <p>
            All open blockers — manual and rule-derived — with severity, mitigation owner, and status.
            Rule-derived blockers are auto-generated from gate failures and capability checks.
          </p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Open Blockers</span>
              <span className="metric__value">{openBlockers.length}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Critical</span>
              <span className="metric__value">
                {openBlockers.filter((b) => b.severity === "Critical").length}
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Rule-derived</span>
              <span className="metric__value">
                {openBlockers.filter((b) => b.source === "Rule-derived").length}
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Closed</span>
              <span className="metric__value">{closedBlockers.length}</span>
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
          Running in mock mode — blocker status updates require a live database connection.
        </div>
      )}

      <section className="panel hero__copy">
        <h2>Open Blockers</h2>
        {openBlockers.length === 0 ? (
          <p style={{ color: "var(--muted)", marginTop: 16 }}>
            No open blockers. Assessment is clear for governance review.
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Type</th>
                <th>Entity</th>
                <th>Severity</th>
                <th>Reason</th>
                <th>Mitigation Action</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Due</th>
                {canWrite && <th>Update</th>}
              </tr>
            </thead>
            <tbody>
              {openBlockers.map((item) => (
                <tr key={item.blockerId}>
                  <td>
                    <span className={item.source === "Manual" ? "badge badge--active" : "badge"}>
                      {item.source}
                    </span>
                  </td>
                  <td>{item.blockerType}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.82rem" }}>
                    {item.entityType}:{item.entityId}
                  </td>
                  <td>
                    <span className={severityClass(item.severity)}>{item.severity}</span>
                  </td>
                  <td>{item.blockerReason}</td>
                  <td>{item.mitigationAction ?? "—"}</td>
                  <td>{item.mitigationOwner ?? "—"}</td>
                  <td>
                    <span className={statusClass(item.mitigationStatus)}>
                      {item.mitigationStatus}
                    </span>
                  </td>
                  <td>{item.mitigationDueDate ?? "—"}</td>
                  {canWrite && (
                    <td>
                      {item.source === "Manual" ? (
                        <form action={updateAction} className="inline-form">
                          <input type="hidden" name="blockerId" value={item.blockerId} />
                          <select name="mitigationStatus" defaultValue={item.mitigationStatus}>
                            {MITIGATION_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button type="submit" className="button-secondary" style={{ padding: "6px 12px" }}>
                            Save
                          </button>
                        </form>
                      ) : (
                        <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>Auto</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {closedBlockers.length > 0 && (
        <section className="panel hero__copy">
          <h2>Resolved Blockers</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Mitigation</th>
                <th>Closed At</th>
              </tr>
            </thead>
            <tbody>
              {closedBlockers.map((item) => (
                <tr key={item.blockerId}>
                  <td>
                    <span className={item.source === "Manual" ? "badge badge--active" : "badge"}>
                      {item.source}
                    </span>
                  </td>
                  <td>{item.blockerType}</td>
                  <td>{item.blockerReason}</td>
                  <td>{item.mitigationAction ?? "—"}</td>
                  <td>
                    {item.closedAt ? new Date(item.closedAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
