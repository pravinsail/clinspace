import "server-only";

import type { PoolClient } from "pg";
import { query, withTransaction } from "@/lib/db";
import type {
  StudyWorkspaceAssumption,
  WorkspaceCustomAttribute,
  WorkspaceCustomCheck
} from "@/lib/workspace";

type WorkspaceRow = {
  id: string;
  source_system: string;
  source_study_id: string;
  scenario_name: string;
  planned_site_count: number | null;
  planned_country_count: number | null;
  target_countries: string[] | null;
  recruitment_months: number | null;
  startup_days: number | null;
  irb_days: number | null;
  contract_days: number | null;
  site_activation_days: number | null;
  screen_fail_rate: number | string | null;
  dropout_rate: number | string | null;
  monthly_enrollment_target: number | string | null;
  protocol_version: string | null;
  target_active_sites: number | null;
  imaging_required: string | null;
  central_lab_required: boolean | null;
  pharmacy_required: boolean | null;
  storage_requirement: string | null;
  digital_component_required: boolean | null;
  diversity_objective: string | null;
  procedure_burden_score: number | string | null;
  visit_burden_score: number | string | null;
  eligibility_restrictiveness_score: number | string | null;
  safety_monitoring_complexity_score: number | string | null;
  data_capture_complexity_score: number | string | null;
  notes: string | null;
  updated_at: string | Date;
};

type WorkspaceCustomAttributeRow = {
  custom_attribute_id: string;
  workspace_assumption_id: string;
  attribute_kind: WorkspaceCustomAttribute["kind"];
  attribute_name: string;
  attribute_value: string;
  value_type: WorkspaceCustomAttribute["valueType"];
  operator: string | null;
  unit: string | null;
  notes: string | null;
};

type WorkspaceCustomCheckRow = {
  custom_check_id: string;
  workspace_assumption_id: string;
  check_name: string;
  check_scope: WorkspaceCustomCheck["checkScope"];
  requirement_level: WorkspaceCustomCheck["requirementLevel"];
  status: WorkspaceCustomCheck["status"];
  rationale: string | null;
  action_needed: string | null;
};

const LATEST_WORKSPACE_QUERY = `
  select
    id,
    source_system,
    source_study_id,
    scenario_name,
    planned_site_count,
    planned_country_count,
    target_countries,
    recruitment_months,
    startup_days,
    irb_days,
    contract_days,
    site_activation_days,
    screen_fail_rate,
    dropout_rate,
    monthly_enrollment_target,
    protocol_version,
    target_active_sites,
    imaging_required,
    central_lab_required,
    pharmacy_required,
    storage_requirement,
    digital_component_required,
    diversity_objective,
    procedure_burden_score,
    visit_burden_score,
    eligibility_restrictiveness_score,
    safety_monitoring_complexity_score,
    data_capture_complexity_score,
    notes,
    updated_at
  from clinspace.study_workspace_assumptions
  where source_system = $1
    and source_study_id = $2
  order by updated_at desc
  limit 1
`;

const INSERT_WORKSPACE_QUERY = `
  insert into clinspace.study_workspace_assumptions (
    source_system,
    source_study_id,
    scenario_name,
    planned_site_count,
    planned_country_count,
    target_countries,
    recruitment_months,
    startup_days,
    irb_days,
    contract_days,
    site_activation_days,
    screen_fail_rate,
    dropout_rate,
    monthly_enrollment_target,
    protocol_version,
    target_active_sites,
    imaging_required,
    central_lab_required,
    pharmacy_required,
    storage_requirement,
    digital_component_required,
    diversity_objective,
    procedure_burden_score,
    visit_burden_score,
    eligibility_restrictiveness_score,
    safety_monitoring_complexity_score,
    data_capture_complexity_score,
    notes
  )
  values (
    $1, $2, $3, $4, $5, $6::text[], $7, $8, $9, $10, $11, $12, $13, $14, $15,
    $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
  )
  returning
    id,
    source_system,
    source_study_id,
    scenario_name,
    planned_site_count,
    planned_country_count,
    target_countries,
    recruitment_months,
    startup_days,
    irb_days,
    contract_days,
    site_activation_days,
    screen_fail_rate,
    dropout_rate,
    monthly_enrollment_target,
    protocol_version,
    target_active_sites,
    imaging_required,
    central_lab_required,
    pharmacy_required,
    storage_requirement,
    digital_component_required,
    diversity_objective,
    procedure_burden_score,
    visit_burden_score,
    eligibility_restrictiveness_score,
    safety_monitoring_complexity_score,
    data_capture_complexity_score,
    notes,
    updated_at
`;

function toWorkspace(row: WorkspaceRow): StudyWorkspaceAssumption {
  return {
    id: row.id,
    sourceSystem: row.source_system,
    sourceStudyId: row.source_study_id,
    scenarioName: row.scenario_name,
    plannedSiteCount: row.planned_site_count,
    plannedCountryCount: row.planned_country_count,
    targetCountries: row.target_countries ?? [],
    recruitmentMonths: row.recruitment_months,
    startupDays: row.startup_days,
    irbDays: row.irb_days,
    contractDays: row.contract_days,
    siteActivationDays: row.site_activation_days,
    screenFailRate: row.screen_fail_rate === null ? null : Number(row.screen_fail_rate),
    dropoutRate: row.dropout_rate === null ? null : Number(row.dropout_rate),
    monthlyEnrollmentTarget:
      row.monthly_enrollment_target === null ? null : Number(row.monthly_enrollment_target),
    protocolVersion: row.protocol_version,
    targetActiveSites: row.target_active_sites,
    imagingRequired: row.imaging_required,
    centralLabRequired: row.central_lab_required,
    pharmacyRequired: row.pharmacy_required,
    storageRequirement: row.storage_requirement,
    digitalComponentRequired: row.digital_component_required,
    diversityObjective: row.diversity_objective,
    procedureBurdenScore:
      row.procedure_burden_score === null ? null : Number(row.procedure_burden_score),
    visitBurdenScore: row.visit_burden_score === null ? null : Number(row.visit_burden_score),
    eligibilityRestrictivenessScore:
      row.eligibility_restrictiveness_score === null
        ? null
        : Number(row.eligibility_restrictiveness_score),
    safetyMonitoringComplexityScore:
      row.safety_monitoring_complexity_score === null
        ? null
        : Number(row.safety_monitoring_complexity_score),
    dataCaptureComplexityScore:
      row.data_capture_complexity_score === null ? null : Number(row.data_capture_complexity_score),
    customAttributes: [],
    customChecks: [],
    notes: row.notes,
    updatedAt: new Date(row.updated_at).toISOString()
  };
}

function toCustomAttribute(row: WorkspaceCustomAttributeRow): WorkspaceCustomAttribute {
  return {
    id: row.custom_attribute_id,
    workspaceId: row.workspace_assumption_id,
    kind: row.attribute_kind,
    name: row.attribute_name,
    value: row.attribute_value,
    valueType: row.value_type,
    operator: row.operator,
    unit: row.unit,
    notes: row.notes
  };
}

function toCustomCheck(row: WorkspaceCustomCheckRow): WorkspaceCustomCheck {
  return {
    id: row.custom_check_id,
    workspaceId: row.workspace_assumption_id,
    checkName: row.check_name,
    checkScope: row.check_scope,
    requirementLevel: row.requirement_level,
    status: row.status,
    rationale: row.rationale,
    actionNeeded: row.action_needed
  };
}

export async function fetchLatestWorkspaceAssumption(sourceStudyId: string) {
  const result = await query<WorkspaceRow>(LATEST_WORKSPACE_QUERY, [
    "clinicaltrials_gov",
    sourceStudyId
  ]);
  const row = result.rows[0];
  if (!row) {
    return null;
  }

  const workspace = toWorkspace(row);
  const [attributes, checks] = await Promise.all([
    query<WorkspaceCustomAttributeRow>(
      `
        select *
        from clinspace.study_workspace_custom_attributes
        where workspace_assumption_id = $1
        order by attribute_kind, attribute_name
      `,
      [workspace.id]
    ),
    query<WorkspaceCustomCheckRow>(
      `
        select *
        from clinspace.study_workspace_custom_checks
        where workspace_assumption_id = $1
        order by check_scope, check_name
      `,
      [workspace.id]
    )
  ]);

  workspace.customAttributes = attributes.rows.map(toCustomAttribute);
  workspace.customChecks = checks.rows.map(toCustomCheck);
  return workspace;
}

export async function fetchLatestWorkspaceAssumptionByScenario(
  sourceStudyId: string,
  scenarioName: string
) {
  const result = await query<WorkspaceRow>(
    `
      select
        id,
        source_system,
        source_study_id,
        scenario_name,
        planned_site_count,
        planned_country_count,
        target_countries,
        recruitment_months,
        startup_days,
        irb_days,
        contract_days,
        site_activation_days,
        screen_fail_rate,
        dropout_rate,
        monthly_enrollment_target,
        protocol_version,
        target_active_sites,
        imaging_required,
        central_lab_required,
        pharmacy_required,
        storage_requirement,
        digital_component_required,
        diversity_objective,
        procedure_burden_score,
        visit_burden_score,
        eligibility_restrictiveness_score,
        safety_monitoring_complexity_score,
        data_capture_complexity_score,
        notes,
        updated_at
      from clinspace.study_workspace_assumptions
      where source_system = $1
        and source_study_id = $2
        and scenario_name = $3
      order by updated_at desc
      limit 1
    `,
    ["clinicaltrials_gov", sourceStudyId, scenarioName]
  );
  const row = result.rows[0];
  if (!row) {
    return null;
  }

  const workspace = toWorkspace(row);
  const [attributes, checks] = await Promise.all([
    query<WorkspaceCustomAttributeRow>(
      `
        select *
        from clinspace.study_workspace_custom_attributes
        where workspace_assumption_id = $1
        order by attribute_kind, attribute_name
      `,
      [workspace.id]
    ),
    query<WorkspaceCustomCheckRow>(
      `
        select *
        from clinspace.study_workspace_custom_checks
        where workspace_assumption_id = $1
        order by check_scope, check_name
      `,
      [workspace.id]
    )
  ]);

  workspace.customAttributes = attributes.rows.map(toCustomAttribute);
  workspace.customChecks = checks.rows.map(toCustomCheck);
  return workspace;
}

async function insertCustomAttributes(
  client: PoolClient,
  workspaceId: string,
  attributes: WorkspaceCustomAttribute[]
) {
  for (const attribute of attributes) {
    await client.query(
      `
        insert into clinspace.study_workspace_custom_attributes (
          workspace_assumption_id,
          attribute_kind,
          attribute_name,
          attribute_value,
          value_type,
          operator,
          unit,
          notes
        )
        values ($1,$2,$3,$4,$5,$6,$7,$8)
      `,
      [
        workspaceId,
        attribute.kind,
        attribute.name,
        attribute.value,
        attribute.valueType,
        attribute.operator,
        attribute.unit,
        attribute.notes
      ]
    );
  }
}

async function insertCustomChecks(
  client: PoolClient,
  workspaceId: string,
  checks: WorkspaceCustomCheck[]
) {
  for (const check of checks) {
    await client.query(
      `
        insert into clinspace.study_workspace_custom_checks (
          workspace_assumption_id,
          check_name,
          check_scope,
          requirement_level,
          status,
          rationale,
          action_needed
        )
        values ($1,$2,$3,$4,$5,$6,$7)
      `,
      [
        workspaceId,
        check.checkName,
        check.checkScope,
        check.requirementLevel,
        check.status,
        check.rationale,
        check.actionNeeded
      ]
    );
  }
}

export async function insertWorkspaceAssumption(input: StudyWorkspaceAssumption) {
  return withTransaction(async (client) => {
    const result = await client.query<WorkspaceRow>(INSERT_WORKSPACE_QUERY, [
      input.sourceSystem,
      input.sourceStudyId,
      input.scenarioName,
      input.plannedSiteCount,
      input.plannedCountryCount,
      input.targetCountries,
      input.recruitmentMonths,
      input.startupDays,
      input.irbDays,
      input.contractDays,
      input.siteActivationDays,
      input.screenFailRate,
      input.dropoutRate,
      input.monthlyEnrollmentTarget,
      input.protocolVersion,
      input.targetActiveSites,
      input.imagingRequired,
      input.centralLabRequired,
      input.pharmacyRequired,
      input.storageRequirement,
      input.digitalComponentRequired,
      input.diversityObjective,
      input.procedureBurdenScore,
      input.visitBurdenScore,
      input.eligibilityRestrictivenessScore,
      input.safetyMonitoringComplexityScore,
      input.dataCaptureComplexityScore,
      input.notes
    ]);

    const workspace = toWorkspace(result.rows[0]);
    await insertCustomAttributes(client, workspace.id!, input.customAttributes);
    await insertCustomChecks(client, workspace.id!, input.customChecks);

    workspace.customAttributes = input.customAttributes.map((attribute) => ({
      ...attribute,
      workspaceId: workspace.id
    }));
    workspace.customChecks = input.customChecks.map((check) => ({
      ...check,
      workspaceId: workspace.id
    }));

    return workspace;
  });
}

export async function importWorkspaceExtensions(
  workspaceId: string,
  input: {
    mode: "append" | "replace";
    attributes: WorkspaceCustomAttribute[];
    checks: WorkspaceCustomCheck[];
    sourceLabel?: string | null;
  }
) {
  return withTransaction(async (client) => {
    if (input.mode === "replace") {
      await client.query(
        `delete from clinspace.study_workspace_custom_attributes where workspace_assumption_id = $1`,
        [workspaceId]
      );
      await client.query(
        `delete from clinspace.study_workspace_custom_checks where workspace_assumption_id = $1`,
        [workspaceId]
      );
    }

    await insertCustomAttributes(client, workspaceId, input.attributes);
    await insertCustomChecks(client, workspaceId, input.checks);

    const attributeCount = input.attributes.length;
    const checkCount = input.checks.length;
    await client.query(
      `
        insert into clinspace.study_workspace_import_runs (
          workspace_assumption_id,
          import_mode,
          imported_attribute_count,
          imported_check_count,
          source_label
        )
        values ($1,$2,$3,$4,$5)
      `,
      [workspaceId, input.mode, attributeCount, checkCount, input.sourceLabel ?? null]
    );
    return { attributeCount, checkCount };
  });
}
