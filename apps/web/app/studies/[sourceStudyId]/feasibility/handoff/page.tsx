import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { updateHandoffStatusAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import type { HandoffPackage, HandoffStatus } from "@/lib/feasibility/types";

const HANDOFF_STATUSES: HandoffStatus[] = [
  "Not ready",
  "Ready for handoff",
  "Sent",
  "Accepted",
  "Closed / not applicable"
];

function statusClass(status: HandoffStatus) {
  if (status === "Accepted" || status === "Closed / not applicable") return "badge badge--active";
  if (status === "Sent" || status === "Ready for handoff") return "badge badge--warning";
  return "badge badge--error";
}

export default async function FeasibilityHandoffPage({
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
  const updateAction = updateHandoffStatusAction.bind(null, sourceStudyId);

  const readyCount = snapshot.handoff.filter(
    (h) => h.handoffStatus === "Accepted" || h.handoffStatus === "Closed / not applicable"
  ).length;

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Handoff Tracker</h1>
          <p>
            Startup, CTMS, and eTMF handoff readiness. Update status as packages are sent
            to downstream systems.
          </p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Packages</span>
              <span className="metric__value">{snapshot.handoff.length}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Accepted / Closed</span>
              <span className="metric__value">{readyCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Pending</span>
              <span className="metric__value">{snapshot.handoff.length - readyCount}</span>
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
          Running in mock mode — handoff status updates require a live database connection.
        </div>
      )}

      <section className="panel hero__copy">
        <h2>Handoff Packages</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Target System</th>
              <th>Package Type</th>
              <th>Owner</th>
              <th>Status</th>
              <th>CTMS</th>
              <th>eTMF</th>
              <th>Startup / SSU</th>
              <th>Handoff Date</th>
              <th>Notes</th>
              {canWrite && <th>Update</th>}
            </tr>
          </thead>
          <tbody>
            {snapshot.handoff.map((item) => (
              <tr key={item.handoffId}>
                <td><strong>{item.handoffTargetSystem}</strong></td>
                <td>{item.handoffPackageType}</td>
                <td>{item.handoffOwner ?? "—"}</td>
                <td>
                  <span className={statusClass(item.handoffStatus)}>{item.handoffStatus}</span>
                </td>
                <td>{item.ctmsUpdateStatus ?? "—"}</td>
                <td>{item.etmfUpdateStatus ?? "—"}</td>
                <td>{item.startupTrackerStatus ?? "—"}</td>
                <td>{item.handoffDate ? new Date(item.handoffDate).toLocaleDateString() : "—"}</td>
                <td style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{item.notes ?? "—"}</td>
                {canWrite && (
                  <td>
                    <form action={updateAction} className="inline-form">
                      <input type="hidden" name="handoffId" value={item.handoffId} />
                      <select name="handoffStatus" defaultValue={item.handoffStatus}>
                        {HANDOFF_STATUSES.map((s) => (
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
    </>
  );
}
