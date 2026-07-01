import Link from "next/link";
import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { getRecruitmentForecastSnapshot } from "@/lib/forecast-service";
import { readActionFeedback } from "@/lib/form-utils";
import { getWorkspaceSnapshot } from "@/lib/workspace-service";
import { saveProtocolFitAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import { confidenceLevels } from "@/lib/feasibility/types";

export default async function FeasibilityProtocolPage({
  params,
  searchParams
}: {
  params: Promise<{ sourceStudyId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { sourceStudyId } = await params;
  const resolvedSearchParams = await searchParams;
  const [feasibility, forecast, workspaceSnapshot] = await Promise.all([
    getFeasibilityWorkspaceSnapshot(sourceStudyId),
    getRecruitmentForecastSnapshot(sourceStudyId),
    getWorkspaceSnapshot(sourceStudyId)
  ]);

  if (!feasibility || !workspaceSnapshot) {
    notFound();
  }

  const canWrite = isDatabaseConfigured();
  const protocolFitAction = saveProtocolFitAction.bind(null, sourceStudyId);
  const protocolFitFeedback = readActionFeedback(resolvedSearchParams, "protocolFit");
  const CONFIDENCE_OPTS = confidenceLevels;
  const protocolInputs = forecast?.workspace ?? workspaceSnapshot.workspace;

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Protocol Feasibility</h1>
          <p>Protocol burden, site-level protocol fit, and enrollment-feasibility outputs.</p>
        </div>
        <aside className="panel hero__aside">
          <h2>Navigation</h2>
          <FeasibilityNav sourceStudyId={sourceStudyId} />
        </aside>
      </section>

      <section className="content-grid">
        <section className="panel">
          <h2>Protocol Inputs</h2>
          <table className="table">
            <tbody>
              <tr><th>Protocol Version</th><td>{protocolInputs.protocolVersion ?? "—"}</td></tr>
              <tr><th>Target Active Sites</th><td>{protocolInputs.targetActiveSites ?? "—"}</td></tr>
              <tr><th>Imaging Required</th><td>{protocolInputs.imagingRequired ?? "—"}</td></tr>
              <tr><th>Central Lab Required</th><td>{String(protocolInputs.centralLabRequired ?? "—")}</td></tr>
              <tr><th>Pharmacy Required</th><td>{String(protocolInputs.pharmacyRequired ?? "—")}</td></tr>
              <tr><th>Procedure Burden</th><td>{protocolInputs.procedureBurdenScore ?? "—"}</td></tr>
              <tr><th>Visit Burden</th><td>{protocolInputs.visitBurdenScore ?? "—"}</td></tr>
              <tr><th>Eligibility Restrictiveness</th><td>{protocolInputs.eligibilityRestrictivenessScore ?? "—"}</td></tr>
            </tbody>
          </table>
          <div className="link-list">
            <Link href={`/studies/${sourceStudyId}/workspace`}>Edit Workspace Inputs</Link>
          </div>
        </section>

        <section className="panel">
          <h2>Enrollment Forecast Scenarios</h2>
          {forecast ? (
            <div className="stack">
              {forecast.forecast.scenarios.map((scenario) => (
                <div className="stack-card" key={scenario.scenario}>
                  <h3>{scenario.scenario}</h3>
                  <p>Effective monthly enrollment: {scenario.effectiveMonthlyEnrollment}</p>
                  <p>Completion: {scenario.projectedCompletionLabel}</p>
                  <p>Country strategy: {scenario.countryStrategy.join(", ") || "—"}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="callout callout--warn" style={{ marginTop: 16 }}>
              <strong>Forecast unavailable</strong>
              <p>
                Protocol feasibility is still available from workspace data, but forecast scenarios
                could not be loaded for this study.
              </p>
            </div>
          )}
        </section>
      </section>

      {!canWrite && (
        <div style={{ padding: "12px 20px", background: "rgba(255,200,100,0.15)", border: "1px solid var(--warn)", borderRadius: 14, marginBottom: 4, fontSize: "0.88rem" }}>
          Running in mock mode — protocol fit updates require a live database connection.
        </div>
      )}

      {protocolFitFeedback && (
        <section className={`callout callout--${protocolFitFeedback.variant}`} style={{ marginBottom: 18 }}>
          <strong>{protocolFitFeedback.title}</strong>
          <p>{protocolFitFeedback.message}</p>
        </section>
      )}

      <section className="panel">
        <h2>Site Protocol Fit</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Site</th>
              <th>Eligible Patients</th>
              <th>Screen Failure %</th>
              <th>Dropout %</th>
              <th>Rand / Month</th>
              <th>Competing Trials</th>
              <th>Procedure Fit</th>
              <th>Lab Fit</th>
              <th>Pharmacy Fit</th>
              <th>Imaging Fit</th>
              <th>Interest</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {feasibility.sites.map((item) => {
              const p = item.protocol;
              const site = item.site;
              return (
                <tr key={site.siteId}>
                  <td>{site.facilityName}</td>
                  <td>{p?.estimatedEligiblePatients ?? "—"}</td>
                  <td>{p?.expectedScreenFailureRate != null ? `${(p.expectedScreenFailureRate * 100).toFixed(0)}%` : "—"}</td>
                  <td>{p?.expectedDropoutRate != null ? `${(p.expectedDropoutRate * 100).toFixed(0)}%` : "—"}</td>
                  <td>{p?.expectedRandomizationsPerMonth ?? "—"}</td>
                  <td>{p?.competingTrialsCount ?? "—"}</td>
                  <td>{p?.procedureFit ?? "—"}</td>
                  <td>{p?.labFit ?? "—"}</td>
                  <td>{p?.pharmacyFit ?? "—"}</td>
                  <td>{p?.imagingFit ?? "—"}</td>
                  <td>{p?.siteInterestLevel ?? "—"}</td>
                  <td>{p?.patientEstimateConfidence ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {canWrite && (
        <section className="panel">
          <h2>Update Protocol Fit Estimates</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginTop: 4 }}>
            Enter site-level protocol fit data. Used in site scoring and enrollment forecasting.
          </p>
          <div className="stack">
            {feasibility.sites.map((item) => {
              const p = item.protocol;
              return (
                <div className="stack-card" key={item.site.siteId}>
                  <h3>{item.site.facilityName}</h3>
                  <form action={protocolFitAction} className="workspace-form">
                    <input type="hidden" name="assessmentId" value={feasibility.assessment.assessmentId} />
                    <input type="hidden" name="siteId" value={item.site.siteId} />
                    <div className="workspace-grid">
                      <label className="field">
                        <span>Eligible Patients (est.)</span>
                        <input name="estimatedEligiblePatients" type="number" min="0" defaultValue={p?.estimatedEligiblePatients ?? ""} placeholder="e.g. 40" />
                      </label>
                      <label className="field">
                        <span>Rand / Month</span>
                        <input name="expectedRandomizationsPerMonth" type="number" step="0.1" min="0" defaultValue={p?.expectedRandomizationsPerMonth ?? ""} placeholder="e.g. 2.5" />
                      </label>
                      <label className="field">
                        <span>Screen Failure Rate (0–1)</span>
                        <input name="expectedScreenFailureRate" type="number" step="0.01" min="0" max="1" defaultValue={p?.expectedScreenFailureRate ?? ""} placeholder="e.g. 0.35" />
                      </label>
                      <label className="field">
                        <span>Dropout Rate (0–1)</span>
                        <input name="expectedDropoutRate" type="number" step="0.01" min="0" max="1" defaultValue={p?.expectedDropoutRate ?? ""} placeholder="e.g. 0.10" />
                      </label>
                      <label className="field">
                        <span>Competing Trials</span>
                        <input name="competingTrialsCount" type="number" min="0" defaultValue={p?.competingTrialsCount ?? ""} placeholder="e.g. 2" />
                      </label>
                      <label className="field">
                        <span>Site Interest Level</span>
                        <select name="siteInterestLevel" defaultValue={p?.siteInterestLevel ?? ""}>
                          <option value="">—</option>
                          <option value="High">High</option>
                          <option value="Moderate">Moderate</option>
                          <option value="Low">Low</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Patient Estimate Confidence</span>
                        <select name="patientEstimateConfidence" defaultValue={p?.patientEstimateConfidence ?? ""}>
                          <option value="">—</option>
                          {CONFIDENCE_OPTS.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Procedure Fit</span>
                        <select name="procedureFit" defaultValue={p?.procedureFit ?? ""}>
                          <option value="">—</option>
                          <option value="Full">Full</option>
                          <option value="Partial">Partial</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Lab Fit</span>
                        <select name="labFit" defaultValue={p?.labFit ?? ""}>
                          <option value="">—</option>
                          <option value="Full">Full</option>
                          <option value="Partial">Partial</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Pharmacy Fit</span>
                        <select name="pharmacyFit" defaultValue={p?.pharmacyFit ?? ""}>
                          <option value="">—</option>
                          <option value="Full">Full</option>
                          <option value="Partial">Partial</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Imaging Fit</span>
                        <select name="imagingFit" defaultValue={p?.imagingFit ?? ""}>
                          <option value="">—</option>
                          <option value="Full">Full</option>
                          <option value="Partial">Partial</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Recruitment Plan Quality</span>
                        <select name="recruitmentPlanQuality" defaultValue={p?.recruitmentPlanQuality ?? ""}>
                          <option value="">—</option>
                          <option value="Strong">Strong</option>
                          <option value="Adequate">Adequate</option>
                          <option value="Weak">Weak</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                    </div>
                    <button type="submit" className="button-secondary" style={{ marginTop: 8 }}>Save Protocol Fit</button>
                  </form>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
