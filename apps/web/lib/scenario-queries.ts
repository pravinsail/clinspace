import "server-only";

import { query } from "@/lib/db";
import type { StudyWorkspaceAssumption } from "@/lib/workspace";

type ScenarioRow = {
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

const LIST_SCENARIOS_QUERY = `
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
  order by updated_at desc, scenario_name
`;

const GET_SCENARIO_QUERY = `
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
`;

function toScenario(row: ScenarioRow): StudyWorkspaceAssumption {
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

export async function fetchStudyScenarios(sourceStudyId: string) {
  const result = await query<ScenarioRow>(LIST_SCENARIOS_QUERY, ["clinicaltrials_gov", sourceStudyId]);
  return result.rows.map(toScenario);
}

export async function fetchScenarioByName(sourceStudyId: string, scenarioName: string) {
  const result = await query<ScenarioRow>(GET_SCENARIO_QUERY, [
    "clinicaltrials_gov",
    sourceStudyId,
    scenarioName
  ]);
  const row = result.rows[0];
  return row ? toScenario(row) : null;
}
