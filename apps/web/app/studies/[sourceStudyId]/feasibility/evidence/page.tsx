import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { addEvidenceAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import type { ConfidenceLevel } from "@/lib/feasibility/types";

const CONFIDENCE_LEVELS: ConfidenceLevel[] = ["High", "Medium", "Low"];

function confidenceClass(level: ConfidenceLevel) {
  if (level === "High") return "badge badge--active";
  if (level === "Medium") return "badge badge--warning";
  return "badge badge--error";
}

export default async function FeasibilityEvidencePage({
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
  const addAction = addEvidenceAction.bind(null, sourceStudyId);

  const highCount = snapshot.evidence.filter((e) => e.confidenceLevel === "High").length;
  const medCount = snapshot.evidence.filter((e) => e.confidenceLevel === "Medium").length;
  const lowCount = snapshot.evidence.filter((e) => e.confidenceLevel === "Low").length;

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Evidence Register</h1>
          <p>Decision-support evidence across program, protocol, documents, and site feasibility.</p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Total Items</span>
              <span className="metric__value">{snapshot.evidence.length}</span>
            </div>
            <div className="metric">
              <span className="metric__label">High Confidence</span>
              <span className="metric__value">{highCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Medium</span>
              <span className="metric__value">{medCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Low</span>
              <span className="metric__value">{lowCount}</span>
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
          Running in mock mode — adding evidence requires a live database connection.
        </div>
      )}

      <section className="panel hero__copy">
        <h2>Evidence Items</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Entity</th>
              <th>Type</th>
              <th>Source</th>
              <th>Owner</th>
              <th>Confidence</th>
              <th>Status</th>
              <th>Supports Check</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.evidence.map((item) => (
              <tr key={item.evidenceId}>
                <td>
                  <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{item.entityType}</span>
                  <br />
                  <strong style={{ fontSize: "0.88rem" }}>{item.entityId || "—"}</strong>
                </td>
                <td>{item.evidenceType}</td>
                <td>{item.evidenceSource}</td>
                <td>{item.evidenceOwner ?? "—"}</td>
                <td>
                  <span className={confidenceClass(item.confidenceLevel)}>{item.confidenceLevel}</span>
                </td>
                <td>{item.status}</td>
                <td style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{item.supportsCheck ?? "—"}</td>
                <td style={{ fontSize: "0.8rem" }}>
                  {item.evidenceLink
                    ? <a href={item.evidenceLink} target="_blank" rel="noopener noreferrer">View</a>
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {canWrite && (
        <section className="panel hero__copy">
          <h2>Add Evidence</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginTop: 4 }}>
            Record a new evidence item supporting the feasibility assessment.
          </p>
          <form action={addAction} className="workspace-form" style={{ maxWidth: 640 }}>
            <input type="hidden" name="assessmentId" value={snapshot.assessment.assessmentId} />
            <div className="workspace-grid">
              <label className="field">
                <span>Entity Type</span>
                <select name="entityType">
                  <option value="program">Program</option>
                  <option value="site">Site</option>
                  <option value="document">Document</option>
                  <option value="protocol">Protocol</option>
                </select>
              </label>
              <label className="field">
                <span>Entity ID</span>
                <input name="entityId" placeholder="Site ID, doc name, or leave blank for program" />
              </label>
              <label className="field">
                <span>Evidence Type</span>
                <input name="evidenceType" placeholder="e.g. Site visit report, Database query" required />
              </label>
              <label className="field">
                <span>Confidence Level</span>
                <select name="confidenceLevel">
                  {CONFIDENCE_LEVELS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Owner</span>
                <input name="evidenceOwner" placeholder="Name / role" />
              </label>
              <label className="field">
                <span>Link (optional)</span>
                <input name="evidenceLink" placeholder="https://..." type="url" />
              </label>
            </div>
            <label className="field">
              <span>Evidence Source</span>
              <textarea name="evidenceSource" rows={2} placeholder="Describe the evidence source..." required />
            </label>
            <label className="field">
              <span>Supports Check (optional)</span>
              <input name="supportsCheck" placeholder="Which feasibility check does this support?" />
            </label>
            <button type="submit" className="button-primary">Add Evidence</button>
          </form>
        </section>
      )}
    </>
  );
}
