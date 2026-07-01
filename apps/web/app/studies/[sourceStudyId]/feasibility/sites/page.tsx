import { notFound } from "next/navigation";
import { FeasibilityNav } from "../_components";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { saveCapabilityAction } from "../actions";
import { isDatabaseConfigured } from "@/lib/db";
import type { Recommendation } from "@/lib/feasibility/types";

function recBadge(rec: Recommendation | undefined) {
  if (!rec) return "badge";
  if (rec === "Select") return "badge badge--active";
  if (rec === "Consider with mitigation") return "badge badge--warning";
  if (rec === "Further review") return "badge badge--warning";
  return "badge badge--error";
}

function score(value: number | undefined) {
  if (value === undefined) return "—";
  return value.toFixed(1);
}

export default async function FeasibilitySitesPage({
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
  const capabilityAction = saveCapabilityAction.bind(null, sourceStudyId);

  const recs = snapshot.readiness.siteRecommendations;
  const selectCount = recs.filter((r) => r.recommendation === "Select").length;
  const considerCount = recs.filter((r) => r.recommendation === "Consider with mitigation").length;
  const deferCount = recs.filter((r) => r.recommendation === "Deferred - docs incomplete").length;
  const doNotCount = recs.filter((r) => r.recommendation === "Do not select").length;

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Site Feasibility</h1>
          <p>
            Candidate sites with per-component weighted scores: patient access, protocol fit,
            performance, startup readiness, capacity, and strategic value.
          </p>
          <div className="metric-grid">
            <div className="metric">
              <span className="metric__label">Select</span>
              <span className="metric__value">{selectCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Consider</span>
              <span className="metric__value">{considerCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Deferred</span>
              <span className="metric__value">{deferCount}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Do not select</span>
              <span className="metric__value">{doNotCount}</span>
            </div>
          </div>
        </div>
        <aside className="panel hero__aside">
          <h2>Navigation</h2>
          <FeasibilityNav sourceStudyId={sourceStudyId} />
        </aside>
      </section>

      <section className="panel hero__copy">
        <h2>Site Score Breakdown</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Site</th>
              <th>Country</th>
              <th>Type</th>
              <th>PI</th>
              <th>Access<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>25%</span></th>
              <th>Fit<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>20%</span></th>
              <th>Perf<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>15%</span></th>
              <th>Startup<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>15%</span></th>
              <th>Capacity<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>15%</span></th>
              <th>Strategic<br /><span style={{ fontWeight: "normal", fontSize: "0.75rem" }}>10%</span></th>
              <th>Weighted</th>
              <th>Recommendation</th>
              <th>Blockers</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.sites.map((item) => {
              const rec = recs.find((r) => r.siteId === item.site.siteId);
              return (
                <tr key={item.site.siteId}>
                  <td>
                    <strong>{item.site.facilityName}</strong>
                    {item.site.preferredSiteFlag && (
                      <span className="badge badge--active" style={{ marginLeft: 6, fontSize: "0.7rem" }}>
                        Preferred
                      </span>
                    )}
                  </td>
                  <td>{item.site.country}</td>
                  <td>{item.site.siteType ?? "—"}</td>
                  <td>{item.site.piName ?? "—"}</td>
                  <td style={{ fontFamily: "monospace" }}>{score(rec?.patientAccessScore)}</td>
                  <td style={{ fontFamily: "monospace" }}>{score(rec?.protocolFitScore)}</td>
                  <td style={{ fontFamily: "monospace" }}>{score(rec?.performanceScore)}</td>
                  <td style={{ fontFamily: "monospace" }}>{score(rec?.startupReadinessScore)}</td>
                  <td style={{ fontFamily: "monospace" }}>{score(rec?.capacityScore)}</td>
                  <td style={{ fontFamily: "monospace" }}>{score(rec?.strategicScore)}</td>
                  <td style={{ fontFamily: "monospace", fontWeight: "bold" }}>
                    {rec ? rec.weightedScore.toFixed(2) : "—"}
                  </td>
                  <td>
                    <span className={recBadge(rec?.recommendation)}>
                      {rec?.recommendation ?? "—"}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                    {rec?.hardBlockerReasons.length
                      ? rec.hardBlockerReasons.map((r, i) => <div key={i}>{r}</div>)
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {!canWrite && (
        <div style={{ padding: "12px 20px", background: "rgba(255,200,100,0.15)", border: "1px solid var(--warn)", borderRadius: 14, marginBottom: 4, fontSize: "0.88rem" }}>
          Running in mock mode — capability updates require a live database connection.
        </div>
      )}

      {canWrite && (
        <section className="panel hero__copy">
          <h2>Update Site Capabilities</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginTop: 4 }}>
            Record or update capability inputs for each site. Changes are reflected in the site score on next load.
          </p>
          <div className="stack">
            {snapshot.sites.map((item) => {
              const cap = item.capability;
              return (
                <div className="stack-card" key={item.site.siteId}>
                  <h3>{item.site.facilityName}</h3>
                  <form action={capabilityAction} className="workspace-form">
                    <input type="hidden" name="assessmentId" value={snapshot.assessment.assessmentId} />
                    <input type="hidden" name="siteId" value={item.site.siteId} />
                    <div className="workspace-grid">
                      <label className="field">
                        <span>CRC Support</span>
                        <select name="crcSupport" defaultValue={cap?.crcSupport ?? ""}>
                          <option value="">—</option>
                          <option value="Dedicated">Dedicated</option>
                          <option value="Shared">Shared</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>CRC FTE</span>
                        <input name="crcFte" type="number" step="0.25" min="0" max="10" defaultValue={cap?.crcFte ?? ""} placeholder="e.g. 1.5" />
                      </label>
                      <label className="field">
                        <span>PI Availability</span>
                        <select name="piAvailability" defaultValue={cap?.piAvailability ?? ""}>
                          <option value="">—</option>
                          <option value="High">High</option>
                          <option value="Moderate">Moderate</option>
                          <option value="Limited">Limited</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Pharmacy Available</span>
                        <select name="pharmacyAvailable" defaultValue={cap?.pharmacyAvailable == null ? "" : String(cap.pharmacyAvailable)}>
                          <option value="">—</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Centrifuge</span>
                        <select name="centrifugeAvailable" defaultValue={cap?.centrifugeAvailable == null ? "" : String(cap.centrifugeAvailable)}>
                          <option value="">—</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Sample Processing</span>
                        <select name="sampleProcessingAvailable" defaultValue={cap?.sampleProcessingAvailable == null ? "" : String(cap.sampleProcessingAvailable)}>
                          <option value="">—</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Imaging Available</span>
                        <select name="imagingAvailable" defaultValue={cap?.imagingAvailable ?? ""}>
                          <option value="">—</option>
                          <option value="On-site">On-site</option>
                          <option value="Off-site">Off-site</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Central Lab Shipping</span>
                        <select name="centralLabShippingAvailable" defaultValue={cap?.centralLabShippingAvailable == null ? "" : String(cap.centralLabShippingAvailable)}>
                          <option value="">—</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>EDC Experience</span>
                        <select name="edcExperience" defaultValue={cap?.edcExperience ?? ""}>
                          <option value="">—</option>
                          <option value="Expert">Expert</option>
                          <option value="Proficient">Proficient</option>
                          <option value="Basic">Basic</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>eSource Readiness</span>
                        <select name="esourceReadiness" defaultValue={cap?.esourceReadiness ?? ""}>
                          <option value="">—</option>
                          <option value="Ready">Ready</option>
                          <option value="Partial">Partial</option>
                          <option value="Not ready">Not ready</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Remote Monitoring</span>
                        <select name="remoteMonitoringReadiness" defaultValue={cap?.remoteMonitoringReadiness ?? ""}>
                          <option value="">—</option>
                          <option value="Ready">Ready</option>
                          <option value="Partial">Partial</option>
                          <option value="Not ready">Not ready</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Storage Capability</span>
                        <select name="storageCapability" defaultValue={cap?.storageCapability ?? ""}>
                          <option value="">—</option>
                          <option value="Adequate">Adequate</option>
                          <option value="Limited">Limited</option>
                          <option value="None">None</option>
                        </select>
                      </label>
                    </div>
                    <button type="submit" className="button-secondary" style={{ marginTop: 8 }}>Save Capability</button>
                  </form>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="panel hero__copy">
        <h2>Score Guide</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Score Range</th>
              <th>Recommendation</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>≥ 4.0</td><td><span className="badge badge--active">Select</span></td><td>Strong across all dimensions</td></tr>
            <tr><td>3.0 – 3.99</td><td><span className="badge badge--warning">Consider with mitigation</span></td><td>Acceptable; address identified gaps</td></tr>
            <tr><td>2.25 – 2.99</td><td><span className="badge badge--warning">Further review</span></td><td>Insufficient evidence or moderate gaps</td></tr>
            <tr><td>&lt; 2.25</td><td><span className="badge badge--error">Do not select</span></td><td>Hard blockers or very low scores</td></tr>
            <tr><td>Any — docs missing</td><td><span className="badge badge--error">Deferred - docs incomplete</span></td><td>Final-selection gate not cleared</td></tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
