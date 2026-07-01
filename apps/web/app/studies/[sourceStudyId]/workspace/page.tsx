import Link from "next/link";
import { notFound } from "next/navigation";
import { readActionFeedback } from "@/lib/form-utils";
import { getWorkspaceSnapshot } from "@/lib/workspace-service";
import type { WorkspaceCustomAttribute, WorkspaceCustomCheck } from "@/lib/workspace";
import { importWorkspaceExtensionsAction, saveWorkspaceAction } from "./actions";

function formatCustomAttributes(
  items: WorkspaceCustomAttribute[],
  kind: "assumption" | "constraint"
) {
  return items
    .filter((item) => item.kind === kind)
    .map((item) =>
      [item.name, item.value, item.valueType, item.operator ?? "", item.unit ?? "", item.notes ?? ""].join(" | ")
    )
    .join("\n");
}

function formatCustomChecks(
  items: WorkspaceCustomCheck[]
) {
  return items
    .map((item) =>
      [item.checkName, item.checkScope, item.requirementLevel, item.status, item.rationale ?? "", item.actionNeeded ?? ""].join(" | ")
    )
    .join("\n");
}

export default async function StudyWorkspacePage({
  params,
  searchParams
}: {
  params: Promise<{ sourceStudyId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { sourceStudyId } = await params;
  const resolvedSearchParams = await searchParams;
  const snapshot = await getWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    notFound();
  }

  const action = saveWorkspaceAction.bind(null, sourceStudyId);
  const importAction = importWorkspaceExtensionsAction.bind(null, sourceStudyId);
  const workspaceSaveFeedback = readActionFeedback(resolvedSearchParams, "workspaceSave");
  const workspaceImportFeedback = readActionFeedback(resolvedSearchParams, "workspaceImport");

  return (
    <>
      <section className="hero">
        <div className="panel hero__copy">
          <h1>Study Workspace</h1>
          <p>
            Baseline assumptions for {snapshot.study.briefTitle ?? snapshot.study.sourceStudyId}.
            This is the input layer for the next forecasting and scenario modules.
          </p>
        </div>
        <aside className="panel hero__aside">
          <h2>Workspace State</h2>
          <p>Source: {snapshot.source}</p>
          <p>Scenario: {snapshot.workspace.scenarioName}</p>
          <div className="link-list">
            <Link href={`/studies/${sourceStudyId}`}>Back to Study</Link>
            <Link href={`/studies/${sourceStudyId}/forecast`}>Open Forecast</Link>
            <Link href={`/api/studies/${sourceStudyId}/workspace`}>Inspect Workspace API</Link>
          </div>
        </aside>
      </section>

      {snapshot.source === "mock" && (
        <section className="callout callout--warn" style={{ marginBottom: 18 }}>
          <strong>Mock mode</strong>
          <p>Workspace saves and imports require a live database connection.</p>
        </section>
      )}

      {workspaceSaveFeedback && (
        <section className={`callout callout--${workspaceSaveFeedback.variant}`} style={{ marginBottom: 18 }}>
          <strong>{workspaceSaveFeedback.title}</strong>
          <p>{workspaceSaveFeedback.message}</p>
        </section>
      )}

      <section className="content-grid">
        <section className="panel">
          <h2>Baseline Assumptions</h2>
          <form action={action} className="workspace-form">
            <label className="field">
              <span>Scenario Name</span>
              <input name="scenarioName" defaultValue={snapshot.workspace.scenarioName} />
            </label>

            <div className="workspace-grid">
              <label className="field">
                <span>Planned Site Count</span>
                <input
                  name="plannedSiteCount"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.plannedSiteCount ?? ""}
                />
              </label>

              <label className="field">
                <span>Planned Country Count</span>
                <input
                  name="plannedCountryCount"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.plannedCountryCount ?? ""}
                />
              </label>

              <label className="field">
                <span>Recruitment Months</span>
                <input
                  name="recruitmentMonths"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.recruitmentMonths ?? ""}
                />
              </label>

              <label className="field">
                <span>Startup Days</span>
                <input
                  name="startupDays"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.startupDays ?? ""}
                />
              </label>

              <label className="field">
                <span>IRB Days</span>
                <input
                  name="irbDays"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.irbDays ?? ""}
                />
              </label>

              <label className="field">
                <span>Contract Days</span>
                <input
                  name="contractDays"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.contractDays ?? ""}
                />
              </label>

              <label className="field">
                <span>Site Activation Days</span>
                <input
                  name="siteActivationDays"
                  type="number"
                  min="0"
                  defaultValue={snapshot.workspace.siteActivationDays ?? ""}
                />
              </label>

              <label className="field">
                <span>Screen-Fail Rate</span>
                <input
                  name="screenFailRate"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  defaultValue={snapshot.workspace.screenFailRate ?? ""}
                />
              </label>

              <label className="field">
                <span>Dropout Rate</span>
                <input
                  name="dropoutRate"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  defaultValue={snapshot.workspace.dropoutRate ?? ""}
                />
              </label>

              <label className="field">
                <span>Monthly Enrollment Target</span>
                <input
                  name="monthlyEnrollmentTarget"
                  type="number"
                  min="0"
                  step="0.1"
                  defaultValue={snapshot.workspace.monthlyEnrollmentTarget ?? ""}
                />
              </label>

              <label className="field">
                <span>Target Countries</span>
                <input
                  name="targetCountries"
                  defaultValue={snapshot.workspace.targetCountries.join(", ")}
                />
              </label>
            </div>

            <label className="field">
              <span>Notes</span>
              <textarea
                name="notes"
                rows={5}
                defaultValue={snapshot.workspace.notes ?? ""}
              />
            </label>

            <section className="stack-card">
              <h3>Protocol Feasibility Inputs</h3>
              <div className="workspace-grid" style={{ marginTop: "12px" }}>
                <label className="field">
                  <span>Protocol Version</span>
                  <input
                    name="protocolVersion"
                    defaultValue={snapshot.workspace.protocolVersion ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Target Active Sites</span>
                  <input
                    name="targetActiveSites"
                    type="number"
                    min="0"
                    defaultValue={snapshot.workspace.targetActiveSites ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Imaging Required</span>
                  <input
                    name="imagingRequired"
                    defaultValue={snapshot.workspace.imagingRequired ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Storage Requirement</span>
                  <input
                    name="storageRequirement"
                    defaultValue={snapshot.workspace.storageRequirement ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Central Lab Required</span>
                  <select
                    name="centralLabRequired"
                    defaultValue={
                      snapshot.workspace.centralLabRequired === null
                        ? ""
                        : String(snapshot.workspace.centralLabRequired)
                    }
                  >
                    <option value="">—</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </label>

                <label className="field">
                  <span>Pharmacy Required</span>
                  <select
                    name="pharmacyRequired"
                    defaultValue={
                      snapshot.workspace.pharmacyRequired === null
                        ? ""
                        : String(snapshot.workspace.pharmacyRequired)
                    }
                  >
                    <option value="">—</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </label>

                <label className="field">
                  <span>Digital Component Required</span>
                  <select
                    name="digitalComponentRequired"
                    defaultValue={
                      snapshot.workspace.digitalComponentRequired === null
                        ? ""
                        : String(snapshot.workspace.digitalComponentRequired)
                    }
                  >
                    <option value="">—</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </label>

                <label className="field">
                  <span>Diversity Objective</span>
                  <input
                    name="diversityObjective"
                    defaultValue={snapshot.workspace.diversityObjective ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Procedure Burden Score</span>
                  <input
                    name="procedureBurdenScore"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    defaultValue={snapshot.workspace.procedureBurdenScore ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Visit Burden Score</span>
                  <input
                    name="visitBurdenScore"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    defaultValue={snapshot.workspace.visitBurdenScore ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Eligibility Restrictiveness</span>
                  <input
                    name="eligibilityRestrictivenessScore"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    defaultValue={snapshot.workspace.eligibilityRestrictivenessScore ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Safety Monitoring Complexity</span>
                  <input
                    name="safetyMonitoringComplexityScore"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    defaultValue={snapshot.workspace.safetyMonitoringComplexityScore ?? ""}
                  />
                </label>

                <label className="field">
                  <span>Data Capture Complexity</span>
                  <input
                    name="dataCaptureComplexityScore"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    defaultValue={snapshot.workspace.dataCaptureComplexityScore ?? ""}
                  />
                </label>
              </div>
            </section>

            <section className="stack-card">
              <h3>Additional Assumptions</h3>
              <p>
                One line per item:
                {" "}
                <code>name | value | type | operator | unit | notes</code>
              </p>
              <textarea
                name="customAssumptions"
                rows={6}
                defaultValue={formatCustomAttributes(snapshot.workspace.customAttributes, "assumption")}
              />
            </section>

            <section className="stack-card">
              <h3>Additional Constraints</h3>
              <p>
                One line per item:
                {" "}
                <code>name | value | type | operator | unit | notes</code>
              </p>
              <textarea
                name="customConstraints"
                rows={6}
                defaultValue={formatCustomAttributes(snapshot.workspace.customAttributes, "constraint")}
              />
            </section>

            <section className="stack-card">
              <h3>User-Defined Checks</h3>
              <p>
                One line per item:
                {" "}
                <code>check name | scope | requirement | status | rationale | action</code>
              </p>
              <textarea
                name="customChecks"
                rows={6}
                defaultValue={formatCustomChecks(snapshot.workspace.customChecks)}
              />
            </section>

            <button className="button-primary" type="submit">
              Save Baseline Assumptions
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Current Values</h2>
          <div className="stack">
            <div className="stack-card">
              <h3>Study Context</h3>
              <p>Status: {snapshot.study.statusStandardized ?? "—"}</p>
              <p>Phase: {snapshot.study.phaseStandardized ?? "—"}</p>
              <p>Enrollment Target: {snapshot.study.enrollmentTarget ?? "—"}</p>
            </div>
            <div className="stack-card">
              <h3>Country Footprint</h3>
              <p>{snapshot.workspace.targetCountries.join(", ") || "No countries set"}</p>
            </div>
            <div className="stack-card">
              <h3>Last Updated</h3>
              <p>{snapshot.workspace.updatedAt ?? "Not yet persisted"}</p>
            </div>
            <div className="stack-card">
              <h3>Protocol Feasibility</h3>
              <p>Version: {snapshot.workspace.protocolVersion ?? "—"}</p>
              <p>Target Active Sites: {snapshot.workspace.targetActiveSites ?? "—"}</p>
              <p>Imaging: {snapshot.workspace.imagingRequired ?? "—"}</p>
            </div>
            <div className="stack-card">
              <h3>Custom Extensions</h3>
              <p>Additional assumptions and constraints: {snapshot.workspace.customAttributes.length}</p>
              <p>User-defined checks: {snapshot.workspace.customChecks.length}</p>
            </div>
          </div>
        </section>
      </section>

      <section className="panel hero__copy">
        <h2>Import Custom Data</h2>
        <p>
          Import additional assumptions, constraints, and user-defined checks by CSV.
          Use either file upload or paste CSV text. `replace` clears prior imported rows
          for this scenario before loading the new set.
        </p>
        {snapshot.source === "mock" && (
          <div className="callout callout--error" style={{ marginTop: 16 }}>
            <strong>Live database required</strong>
            <p>Imports only persist when the app is connected to Postgres. In mock mode this form is non-persistent.</p>
          </div>
        )}

        <form action={importAction} className="workspace-form" style={{ marginTop: 18 }}>
          <input type="hidden" name="scenarioName" value={snapshot.workspace.scenarioName} />

          <div className="workspace-grid">
            <label className="field">
              <span>Import Mode</span>
              <select name="importMode" defaultValue="append">
                <option value="append">Append</option>
                <option value="replace">Replace</option>
              </select>
            </label>
          </div>

          <section className="stack-card">
            <h3>Assumptions CSV</h3>
            <p>
              Columns:
              {" "}
              <code>name,value,value_type,operator,unit,notes</code>
            </p>
            <input type="file" name="assumptionsCsvFile" accept=".csv,text/csv" />
            <textarea
              name="assumptionsCsvText"
              rows={6}
              placeholder={"name,value,value_type,operator,unit,notes\nMax startup budget,250000,number,<=,USD,Initial budget cap"}
            />
          </section>

          <section className="stack-card">
            <h3>Constraints CSV</h3>
            <p>
              Columns:
              {" "}
              <code>name,value,value_type,operator,unit,notes</code>
            </p>
            <input type="file" name="constraintsCsvFile" accept=".csv,text/csv" />
            <textarea
              name="constraintsCsvText"
              rows={6}
              placeholder={"name,value,value_type,operator,unit,notes\nMax screen failure,0.35,number,<=,,Program constraint"}
            />
          </section>

          <section className="stack-card">
            <h3>User Checks CSV</h3>
            <p>
              Columns:
              {" "}
              <code>check_name,check_scope,requirement_level,status,rationale,action_needed</code>
            </p>
            <input type="file" name="checksCsvFile" accept=".csv,text/csv" />
            <textarea
              name="checksCsvText"
              rows={6}
              placeholder={"check_name,check_scope,requirement_level,status,rationale,action_needed\nLocal imaging turnaround verified,Site,Required,Needs external data,No turnaround dataset,Procure imaging ops data"}
            />
          </section>

          <button className="button-primary" type="submit">
            Import Custom Data
          </button>
        </form>
      </section>

      {workspaceImportFeedback && (
        <section className={`callout callout--${workspaceImportFeedback.variant}`} style={{ marginTop: 18 }}>
          <strong>{workspaceImportFeedback.title}</strong>
          <p>{workspaceImportFeedback.message}</p>
        </section>
      )}
    </>
  );
}
