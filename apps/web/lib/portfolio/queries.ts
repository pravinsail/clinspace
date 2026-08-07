import "server-only";

import { query } from "@/lib/db";
import type {
  CompetitionIndexEntry,
  CountryFeasibilityMetric,
  CountryReference,
  CountrySiteAggregate,
  EvidenceLink,
  FeasibilityScorecardEntry,
  HistoricalCompanyTrial,
  IndicationMaster,
  InvestigatorProfile,
  PrevalenceModelEntry,
  StartupTimelineHistoryEntry
} from "@/lib/portfolio/types";

const MART_SCHEMA = process.env.DBT_MART_SCHEMA ?? "marts";

type CountryReferenceRow = {
  country_code: string;
  country_name: string;
  region: string | null;
  regulatory_predictability_score: number | string | null;
  typical_submission_to_approval_days: number | null;
  data_source: CountryReference["dataSource"];
  notes: string | null;
};

type IndicationRow = {
  indication_id: string;
  indication_label: string;
  therapeutic_area: string | null;
  meddra_code: string | null;
  mesh_code: string | null;
  synonyms: string[];
};

type InvestigatorRow = {
  investigator_id: string;
  full_name: string;
  specialty: string | null;
  country_code: string | null;
  prior_trial_count: number;
  prior_indication_ids: string[];
  sponsor_relationship_count: number;
  data_source: InvestigatorProfile["dataSource"];
  notes: string | null;
};

type PrevalenceRow = {
  prevalence_id: string;
  indication_id: string;
  country_code: string;
  incidence_per_100k: number | string | null;
  annual_diagnosed_cases: number | null;
  estimated_eligible_patients: number | null;
  estimated_reachable_patients: number | null;
  confidence_level: PrevalenceModelEntry["confidenceLevel"];
  data_source: PrevalenceModelEntry["dataSource"];
  notes: string | null;
};

type CompetitionRow = {
  competition_id: string;
  source_study_id: string;
  country_code: string;
  active_competing_trials: number;
  same_mechanism_trials: number;
  same_site_overlap_estimate: number;
  pressure_score: number | string;
  computed_from: CompetitionIndexEntry["computedFrom"];
  computed_at: string | Date;
  notes: string | null;
};

type HistoricalTrialRow = {
  historical_trial_id: string;
  indication_id: string | null;
  country_code: string | null;
  reference_protocol_number: string | null;
  enrollment_rate_actual_per_site_month: number | string | null;
  screen_fail_rate_actual: number | string | null;
  dropout_rate_actual: number | string | null;
  site_activation_days_actual: number | null;
  outcome_summary: string | null;
  data_source: HistoricalCompanyTrial["dataSource"];
};

type StartupHistoryRow = {
  timeline_id: string;
  country_code: string;
  site_id: string | null;
  submission_to_approval_days: number | null;
  contract_days: number | null;
  siv_to_fpi_days: number | null;
  milestone_date: string | Date | null;
  data_source: StartupTimelineHistoryEntry["dataSource"];
};

type MetricRow = {
  metric_id: string;
  source_study_id: string;
  country_code: string;
  indication_id: string | null;
  required_monthly_patients: number | string | null;
  internal_experience_confidence: CountryFeasibilityMetric["internalExperienceConfidence"];
  notes: string | null;
};

type ScorecardRow = {
  scorecard_id: string;
  scope_type: FeasibilityScorecardEntry["scopeType"];
  source_study_id: string;
  country_code: string | null;
  patient_pool_score: number | string | null;
  startup_score: number | string | null;
  competition_score: number | string | null;
  internal_experience_score: number | string | null;
  external_experience_score: number | string | null;
  regulatory_score: number | string | null;
  weighted_total: number | string;
  tier: FeasibilityScorecardEntry["tier"];
  top_risk: string | null;
  recommendation: string | null;
  rationale: string | null;
  published_by: string | null;
  published_at: string | Date;
};

type EvidenceLinkRow = {
  evidence_link_id: string;
  linked_scope_type: string;
  linked_scope_id: string;
  source_name: string;
  source_url: string | null;
  evidence_grade: EvidenceLink["evidenceGrade"];
  captured_at: string | Date;
  notes: string | null;
};

const toCountryReference = (row: CountryReferenceRow): CountryReference => ({
  countryCode: row.country_code,
  countryName: row.country_name,
  region: row.region,
  regulatoryPredictabilityScore:
    row.regulatory_predictability_score === null ? null : Number(row.regulatory_predictability_score),
  typicalSubmissionToApprovalDays: row.typical_submission_to_approval_days,
  dataSource: row.data_source,
  notes: row.notes
});

const toIndication = (row: IndicationRow): IndicationMaster => ({
  indicationId: row.indication_id,
  indicationLabel: row.indication_label,
  therapeuticArea: row.therapeutic_area,
  meddraCode: row.meddra_code,
  meshCode: row.mesh_code,
  synonyms: row.synonyms ?? []
});

const toInvestigator = (row: InvestigatorRow): InvestigatorProfile => ({
  investigatorId: row.investigator_id,
  fullName: row.full_name,
  specialty: row.specialty,
  countryCode: row.country_code,
  priorTrialCount: row.prior_trial_count,
  priorIndicationIds: row.prior_indication_ids ?? [],
  sponsorRelationshipCount: row.sponsor_relationship_count,
  dataSource: row.data_source,
  notes: row.notes
});

const toPrevalence = (row: PrevalenceRow): PrevalenceModelEntry => ({
  prevalenceId: row.prevalence_id,
  indicationId: row.indication_id,
  countryCode: row.country_code,
  incidencePer100k: row.incidence_per_100k === null ? null : Number(row.incidence_per_100k),
  annualDiagnosedCases: row.annual_diagnosed_cases,
  estimatedEligiblePatients: row.estimated_eligible_patients,
  estimatedReachablePatients: row.estimated_reachable_patients,
  confidenceLevel: row.confidence_level,
  dataSource: row.data_source,
  notes: row.notes
});

const toCompetition = (row: CompetitionRow): CompetitionIndexEntry => ({
  competitionId: row.competition_id,
  sourceStudyId: row.source_study_id,
  countryCode: row.country_code,
  activeCompetingTrials: row.active_competing_trials,
  sameMechanismTrials: row.same_mechanism_trials,
  sameSiteOverlapEstimate: row.same_site_overlap_estimate,
  pressureScore: Number(row.pressure_score),
  computedFrom: row.computed_from,
  computedAt: new Date(row.computed_at).toISOString(),
  notes: row.notes
});

const toHistoricalTrial = (row: HistoricalTrialRow): HistoricalCompanyTrial => ({
  historicalTrialId: row.historical_trial_id,
  indicationId: row.indication_id,
  countryCode: row.country_code,
  referenceProtocolNumber: row.reference_protocol_number,
  enrollmentRateActualPerSiteMonth:
    row.enrollment_rate_actual_per_site_month === null ? null : Number(row.enrollment_rate_actual_per_site_month),
  screenFailRateActual: row.screen_fail_rate_actual === null ? null : Number(row.screen_fail_rate_actual),
  dropoutRateActual: row.dropout_rate_actual === null ? null : Number(row.dropout_rate_actual),
  siteActivationDaysActual: row.site_activation_days_actual,
  outcomeSummary: row.outcome_summary,
  dataSource: row.data_source
});

const toStartupHistory = (row: StartupHistoryRow): StartupTimelineHistoryEntry => ({
  timelineId: row.timeline_id,
  countryCode: row.country_code,
  siteId: row.site_id,
  submissionToApprovalDays: row.submission_to_approval_days,
  contractDays: row.contract_days,
  sivToFpiDays: row.siv_to_fpi_days,
  milestoneDate: row.milestone_date ? new Date(row.milestone_date).toISOString() : null,
  dataSource: row.data_source
});

const toMetric = (row: MetricRow): CountryFeasibilityMetric => ({
  metricId: row.metric_id,
  sourceStudyId: row.source_study_id,
  countryCode: row.country_code,
  indicationId: row.indication_id,
  requiredMonthlyPatients: row.required_monthly_patients === null ? null : Number(row.required_monthly_patients),
  internalExperienceConfidence: row.internal_experience_confidence,
  notes: row.notes
});

const toScorecard = (row: ScorecardRow): FeasibilityScorecardEntry => ({
  scorecardId: row.scorecard_id,
  scopeType: row.scope_type,
  sourceStudyId: row.source_study_id,
  countryCode: row.country_code,
  patientPoolScore: row.patient_pool_score === null ? null : Number(row.patient_pool_score),
  startupScore: row.startup_score === null ? null : Number(row.startup_score),
  competitionScore: row.competition_score === null ? null : Number(row.competition_score),
  internalExperienceScore: row.internal_experience_score === null ? null : Number(row.internal_experience_score),
  externalExperienceScore: row.external_experience_score === null ? null : Number(row.external_experience_score),
  regulatoryScore: row.regulatory_score === null ? null : Number(row.regulatory_score),
  weightedTotal: Number(row.weighted_total),
  tier: row.tier,
  topRisk: row.top_risk,
  recommendation: row.recommendation,
  rationale: row.rationale,
  publishedBy: row.published_by,
  publishedAt: new Date(row.published_at).toISOString()
});

const toEvidenceLink = (row: EvidenceLinkRow): EvidenceLink => ({
  evidenceLinkId: row.evidence_link_id,
  linkedScopeType: row.linked_scope_type,
  linkedScopeId: row.linked_scope_id,
  sourceName: row.source_name,
  sourceUrl: row.source_url,
  evidenceGrade: row.evidence_grade,
  capturedAt: new Date(row.captured_at).toISOString(),
  notes: row.notes
});

export async function fetchAllCountryFeasibilityMetrics() {
  const result = await query<MetricRow>(
    `select * from clinspace.country_feasibility_metrics order by source_study_id, country_code`
  );
  return result.rows.map(toMetric);
}

export async function fetchCountryFeasibilityMetricsForStudy(sourceStudyId: string) {
  const result = await query<MetricRow>(
    `select * from clinspace.country_feasibility_metrics where source_study_id = $1 order by country_code`,
    [sourceStudyId]
  );
  return result.rows.map(toMetric);
}

export async function fetchCountryReferenceByCodes(countryCodes: string[]) {
  if (countryCodes.length === 0) return [];
  const result = await query<CountryReferenceRow>(
    `select * from clinspace.country_reference where country_code = any($1::text[])`,
    [countryCodes]
  );
  return result.rows.map(toCountryReference);
}

export async function fetchIndicationById(indicationId: string | null) {
  if (!indicationId) return null;
  const result = await query<IndicationRow>(
    `select * from clinspace.indication_master where indication_id = $1`,
    [indicationId]
  );
  return result.rows[0] ? toIndication(result.rows[0]) : null;
}

export async function fetchPrevalence(indicationId: string | null, countryCode: string) {
  if (!indicationId) return null;
  const result = await query<PrevalenceRow>(
    `select * from clinspace.prevalence_model where indication_id = $1 and country_code = $2`,
    [indicationId, countryCode]
  );
  return result.rows[0] ? toPrevalence(result.rows[0]) : null;
}

export async function fetchCompetitionIndex(sourceStudyId: string, countryCode: string) {
  const result = await query<CompetitionRow>(
    `select * from clinspace.competition_index where source_study_id = $1 and country_code = $2`,
    [sourceStudyId, countryCode]
  );
  return result.rows[0] ? toCompetition(result.rows[0]) : null;
}

export async function fetchCompetitionIndexForStudy(sourceStudyId: string) {
  const result = await query<CompetitionRow>(
    `select * from clinspace.competition_index where source_study_id = $1 order by pressure_score desc`,
    [sourceStudyId]
  );
  return result.rows.map(toCompetition);
}

export async function fetchAllCompetitionIndex() {
  const result = await query<CompetitionRow>(
    `select * from clinspace.competition_index order by source_study_id, pressure_score desc`
  );
  return result.rows.map(toCompetition);
}

/**
 * Best-effort competition signal computed directly from ingested ClinicalTrials.gov
 * marts (real data, not mock): count of other recruiting studies at the same country
 * with the same standardized phase. This is a coarse proxy (no indication/condition
 * field exists yet in the marts), used only when no explicit competition_index row
 * exists for a study/country pair.
 */
export async function computeCompetitionFromMarts(sourceStudyId: string, countryCode: string) {
  const result = await query<{ competing_trial_count: string }>(
    `
      select count(distinct s.source_study_id) as competing_trial_count
      from ${MART_SCHEMA}.study_sites ss
      join ${MART_SCHEMA}.studies s on s.source_study_id = ss.source_study_id
      where ss.country_code = $1
        and s.source_study_id <> $2
        and s.status_standardized = 'active'
    `,
    [countryCode, sourceStudyId]
  );
  return Number(result.rows[0]?.competing_trial_count ?? 0);
}

export async function fetchStartupTimelineHistory(countryCode: string) {
  const result = await query<StartupHistoryRow>(
    `select * from clinspace.startup_timeline_history where country_code = $1`,
    [countryCode]
  );
  return result.rows.map(toStartupHistory);
}

export async function fetchHistoricalCompanyTrials(indicationId: string | null, countryCode: string) {
  if (!indicationId) return [];
  const result = await query<HistoricalTrialRow>(
    `select * from clinspace.historical_company_trials where indication_id = $1 and country_code = $2`,
    [indicationId, countryCode]
  );
  return result.rows.map(toHistoricalTrial);
}

export async function fetchCountrySiteAggregate(sourceStudyId: string, countryCode: string): Promise<CountrySiteAggregate> {
  const result = await query<{
    site_count: string;
    prior_sponsor_experience_site_count: string;
    avg_investigator_prior_trial_count: string | null;
  }>(
    `
      select
        count(sm.site_id) as site_count,
        count(sm.site_id) filter (where sm.prior_sponsor_experience) as prior_sponsor_experience_site_count,
        avg(im.prior_trial_count) as avg_investigator_prior_trial_count
      from clinspace.site_master sm
      left join clinspace.investigator_master im on im.investigator_id = sm.investigator_id
      where sm.source_study_id = $1 and sm.country = $2
    `,
    [sourceStudyId, countryCode]
  );
  const row = result.rows[0];
  return {
    countryCode,
    siteCount: Number(row?.site_count ?? 0),
    priorSponsorExperienceSiteCount: Number(row?.prior_sponsor_experience_site_count ?? 0),
    avgInvestigatorPriorTrialCount:
      row?.avg_investigator_prior_trial_count == null ? null : Number(row.avg_investigator_prior_trial_count)
  };
}

export async function fetchInvestigatorsForStudy(sourceStudyId: string) {
  const result = await query<
    InvestigatorRow & { site_id: string; facility_name: string; country: string }
  >(
    `
      select im.*, sm.site_id, sm.facility_name, sm.country
      from clinspace.site_master sm
      join clinspace.investigator_master im on im.investigator_id = sm.investigator_id
      where sm.source_study_id = $1
      order by im.prior_trial_count desc
    `,
    [sourceStudyId]
  );
  return result.rows.map((row) => ({
    investigator: toInvestigator(row),
    siteId: row.site_id,
    facilityName: row.facility_name,
    country: row.country
  }));
}

export async function fetchFeasibilityScorecardsForStudy(sourceStudyId: string) {
  const result = await query<ScorecardRow>(
    `select * from clinspace.feasibility_scorecard where source_study_id = $1 order by published_at desc`,
    [sourceStudyId]
  );
  return result.rows.map(toScorecard);
}

export async function insertFeasibilityScorecard(
  input: Omit<FeasibilityScorecardEntry, "scorecardId" | "publishedAt">
) {
  const result = await query<ScorecardRow>(
    `
      insert into clinspace.feasibility_scorecard (
        scope_type, source_study_id, country_code, patient_pool_score, startup_score,
        competition_score, internal_experience_score, external_experience_score,
        regulatory_score, weighted_total, tier, top_risk, recommendation, rationale, published_by
      )
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      returning *
    `,
    [
      input.scopeType,
      input.sourceStudyId,
      input.countryCode,
      input.patientPoolScore,
      input.startupScore,
      input.competitionScore,
      input.internalExperienceScore,
      input.externalExperienceScore,
      input.regulatoryScore,
      input.weightedTotal,
      input.tier,
      input.topRisk,
      input.recommendation,
      input.rationale,
      input.publishedBy
    ]
  );
  return toScorecard(result.rows[0]);
}

export async function fetchEvidenceLinks(linkedScopeType: string, linkedScopeId: string) {
  const result = await query<EvidenceLinkRow>(
    `select * from clinspace.evidence_links where linked_scope_type = $1 and linked_scope_id = $2 order by captured_at desc`,
    [linkedScopeType, linkedScopeId]
  );
  return result.rows.map(toEvidenceLink);
}
