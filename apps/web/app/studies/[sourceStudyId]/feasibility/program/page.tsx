import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import type { ProgramFeasibilityItem } from "@/lib/feasibility/types";

function confidenceClass(level: ProgramFeasibilityItem["confidenceLevel"]) {
  if (level === "High") return "badge badge--active";
  if (level === "Medium") return "badge badge--warning";
  return "badge badge--error";
}

function riskClass(level: ProgramFeasibilityItem["riskLevel"]) {
  if (level === "Low") return "badge badge--active";
  if (level === "Medium") return "badge badge--warning";
  return "badge badge--error";
}

export default async function FeasibilityProgramPage({
  params
}: {
  params: Promise<{ sourceStudyId: string }>;
}) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    notFound();
  }

  const { programGate } = snapshot.readiness;
  const totalWeight = snapshot.programItems.reduce((s, i) => s + i.weight, 0);

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Program Feasibility</h1>
          <p>Weighted program score, evidence readiness, risks, and mitigations per check area.</p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Weighted Score</span>
              <span className="metric__value">{programGate.weightedScore} / 5</span>
            </div>
            <div className="metric">
              <span className="metric__label">Gate</span>
              <span className="metric__value">{programGate.gate}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Blockers</span>
              <span className="metric__value">
                {snapshot.programItems.filter((i) => i.blockerFlag).length}
              </span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Navigation</h2>
          <FeasibilityNav sourceStudyId={sourceStudyId} />
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Score Contribution Chart</h2>
        <div className="mini-chart">
          {snapshot.programItems.map((item) => {
            const contribution = item.weight * item.score;
            const barPct = Math.round((contribution / (item.weight * 5)) * 100);
            return (
              <div key={item.programFeasibilityItemId} className="mini-chart__row">
                <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{item.checkName.split(" ")[0]}</span>
                <div style={{ background: "var(--line)", borderRadius: 999, height: 12, overflow: "hidden" }}>
                  <div
                    className="mini-chart__bar"
                    style={{ width: `${barPct}%`, height: "100%" }}
                  />
                </div>
                <span style={{ fontSize: "0.82rem", fontFamily: "monospace" }}>
                  {contribution.toFixed(2)} / {item.weight.toFixed(2) + "×5"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel hero__copy">
        <h2>Program Matrix</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Check Area</th>
              <th>Weight</th>
              <th>Score</th>
              <th>Contribution</th>
              <th>Confidence</th>
              <th>Evidence</th>
              <th>Risk</th>
              <th>Blocker</th>
              <th>Mitigation</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.programItems.map((item) => (
              <tr key={item.programFeasibilityItemId}>
                <td>
                  <strong>{item.checkName}</strong>
                  {item.findingSummary && (
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 2 }}>
                      {item.findingSummary}
                    </div>
                  )}
                </td>
                <td style={{ fontFamily: "monospace" }}>{(item.weight * 100).toFixed(0)}%</td>
                <td style={{ fontFamily: "monospace" }}>{item.score}</td>
                <td style={{ fontFamily: "monospace" }}>{(item.weight * item.score).toFixed(2)}</td>
                <td><span className={confidenceClass(item.confidenceLevel)}>{item.confidenceLevel}</span></td>
                <td>{item.evidenceStatus}</td>
                <td><span className={riskClass(item.riskLevel)}>{item.riskLevel}</span></td>
                <td>
                  {item.blockerFlag ? (
                    <span className="badge badge--error">Yes</span>
                  ) : (
                    <span className="badge badge--active">No</span>
                  )}
                </td>
                <td>{item.mitigationAction ?? "—"}</td>
                <td>{item.owner ?? "—"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: "bold" }}>
              <td>Total</td>
              <td style={{ fontFamily: "monospace" }}>{(totalWeight * 100).toFixed(0)}%</td>
              <td>—</td>
              <td style={{ fontFamily: "monospace" }}>{programGate.weightedScore}</td>
              <td colSpan={6} />
            </tr>
          </tfoot>
        </table>
      </section>

      {programGate.topRisks.length > 0 && (
        <section className="panel hero__copy">
          <h2>High / Critical Risk Areas</h2>
          <ul style={{ marginTop: 12, paddingLeft: 20, color: "var(--muted)" }}>
            {programGate.topRisks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
