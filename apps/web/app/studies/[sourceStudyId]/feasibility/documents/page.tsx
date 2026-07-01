import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { updateDocumentStatusAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import type { AssessmentDocument } from "@/lib/feasibility/types";

const DOC_STATUSES: AssessmentDocument["status"][] = [
  "Missing",
  "Draft available",
  "Final available",
  "Approved",
  "Not applicable"
];

function gateClass(available: boolean) {
  return available ? "badge badge--active" : "badge badge--error";
}

export default async function FeasibilityDocumentsPage({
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
  const { documentGate } = snapshot.readiness;

  const updateAction = updateDocumentStatusAction.bind(null, sourceStudyId);

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Document Readiness</h1>
          <p>Protocol and final-selection document gates. Update document status to unlock site selection.</p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Protocol Gate</span>
              <span className="metric__value">
                <span className={gateClass(documentGate.protocolGate)}>
                  {documentGate.protocolGate ? "Pass" : "Fail"}
                </span>
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Final Selection Gate</span>
              <span className="metric__value">
                <span className={gateClass(documentGate.finalSelectionGate)}>
                  {documentGate.finalSelectionGate ? "Pass" : "Fail"}
                </span>
              </span>
            </div>
            <div className="metric">
              <span className="metric__label">Missing (Final)</span>
              <span className="metric__value" style={{ color: documentGate.finalSelectionMissing.length > 0 ? "var(--error)" : "inherit" }}>
                {documentGate.finalSelectionMissing.length}
              </span>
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
          Running in mock mode — document status updates require a live database connection.
        </div>
      )}

      <section className="panel hero__copy">
        <h2>Document Gates</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Protocol Req.</th>
              <th>Final Sel. Req.</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Evidence Link</th>
              <th>Gate Impact</th>
              {canWrite && <th>Update</th>}
            </tr>
          </thead>
          <tbody>
            {snapshot.documents.map((doc) => (
              <tr key={doc.assessmentDocumentId}>
                <td><strong>{doc.documentName}</strong></td>
                <td>{doc.protocolRequired ? "Yes" : "No"}</td>
                <td>{doc.finalSelectionRequired ? "Yes" : "No"}</td>
                <td>
                  <span className={gateClass(doc.available)}>{doc.status}</span>
                </td>
                <td>{doc.owner ?? "—"}</td>
                <td style={{ fontSize: "0.8rem" }}>{doc.evidenceLink ?? "—"}</td>
                <td>{doc.gateImpact}</td>
                {canWrite && (
                  <td>
                    <form action={updateAction} className="inline-form">
                      <input type="hidden" name="assessmentDocumentId" value={doc.assessmentDocumentId} />
                      <select name="status" defaultValue={doc.status}>
                        {DOC_STATUSES.map((s) => (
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
