import "server-only";

import { query } from "@/lib/db";
import type {
  AssessmentDocument,
  FeasibilityAssessment,
  FeasibilityBlocker,
  FeasibilityEvidence,
  GovernanceDecision,
  HandoffPackage,
  ProgramFeasibilityItem,
  ProtocolSiteAssessment,
  SiteCapabilityAssessment,
  SiteMaster,
  SitePerformanceProfile
} from "@/lib/feasibility/types";

type AssessmentRow = {
  assessment_id: string;
  source_study_id: string;
  protocol_number: string;
  protocol_version: string | null;
  assessment_name: string;
  assessment_scope: FeasibilityAssessment["assessmentScope"];
  assessment_status: FeasibilityAssessment["assessmentStatus"];
  requested_by: string;
  assessment_owner: string;
  target_decision_date: string | Date | null;
  created_at: string | Date;
  updated_at: string | Date;
};

type DocumentRow = {
  assessment_document_id: string;
  assessment_id: string;
  document_requirement_id: string;
  document_name: string;
  protocol_required: boolean;
  final_selection_required: boolean;
  status: AssessmentDocument["status"];
  owner: string | null;
  evidence_link: string | null;
  version_date: string | Date | null;
  notes: string | null;
};

type ProgramRow = {
  program_feasibility_item_id: string;
  assessment_id: string;
  check_name: string;
  weight: number | string;
  score: number | string;
  confidence_level: ProgramFeasibilityItem["confidenceLevel"];
  evidence_required: string | null;
  evidence_status: string;
  finding_summary: string | null;
  risk_level: ProgramFeasibilityItem["riskLevel"];
  blocker_flag: boolean;
  mitigation_action: string | null;
  owner: string | null;
};

type SiteRow = {
  site_id: string;
  source_study_id: string;
  facility_name: string;
  country: string;
  city: string | null;
  site_type: string | null;
  pi_name: string | null;
  pi_specialty: string | null;
  preferred_site_flag: boolean;
  prior_sponsor_experience: boolean;
  diversity_reach: string | null;
  contact_status: string | null;
};

type CapabilityRow = {
  capability_assessment_id: string;
  assessment_id: string;
  site_id: string;
  crc_support: string | null;
  crc_fte: number | string | null;
  pi_availability: string | null;
  pharmacy_available: boolean | null;
  storage_capability: string | null;
  centrifuge_available: boolean | null;
  sample_processing_available: boolean | null;
  imaging_available: string | null;
  central_lab_shipping_available: boolean | null;
  edc_experience: string | null;
  esource_readiness: string | null;
  remote_monitoring_readiness: string | null;
};

type PerformanceRow = {
  performance_profile_id: string;
  assessment_id: string;
  site_id: string;
  startup_days: number | null;
  performance_score: number | string | null;
  startup_readiness_score: number | string | null;
  quality_score: number | string | null;
  enrollment_score: number | string | null;
  notes: string | null;
};

type ProtocolRow = {
  protocol_site_assessment_id: string;
  assessment_id: string;
  site_id: string;
  estimated_total_patients: number | null;
  estimated_eligible_patients: number | null;
  expected_screenings_per_month: number | string | null;
  expected_randomizations_per_month: number | string | null;
  expected_screen_failure_rate: number | string | null;
  expected_dropout_rate: number | string | null;
  competing_trials_count: number | null;
  referral_network_strength: string | null;
  recruitment_plan_quality: string | null;
  site_interest_level: string | null;
  patient_estimate_confidence: ProtocolSiteAssessment["patientEstimateConfidence"];
  procedure_fit: string | null;
  lab_fit: string | null;
  pharmacy_fit: string | null;
  imaging_fit: string | null;
};

type EvidenceRow = {
  evidence_id: string;
  assessment_id: string;
  entity_type: string;
  entity_id: string;
  evidence_type: string;
  evidence_source: string;
  evidence_link: string | null;
  evidence_owner: string | null;
  evidence_version_date: string | Date | null;
  confidence_level: FeasibilityEvidence["confidenceLevel"];
  supports_check: string | null;
  status: string;
};

type BlockerRow = {
  blocker_id: string;
  assessment_id: string;
  entity_type: string;
  entity_id: string;
  blocker_type: string;
  severity: FeasibilityBlocker["severity"];
  blocker_reason: string;
  mitigation_action: string | null;
  mitigation_owner: string | null;
  mitigation_due_date: string | Date | null;
  mitigation_status: FeasibilityBlocker["mitigationStatus"];
  reassessment_required: boolean;
  closed_at: string | Date | null;
};

type GovernanceRow = {
  decision_id: string;
  assessment_id: string;
  decision_for: string;
  decision_type: string;
  decision_status: GovernanceDecision["decisionStatus"];
  approved_by: string | null;
  decision_date: string | Date | null;
  decision_rationale: string | null;
  conditions: string | null;
};

type HandoffRow = {
  handoff_id: string;
  assessment_id: string;
  handoff_target_system: string;
  handoff_package_type: string;
  handoff_owner: string | null;
  handoff_status: HandoffPackage["handoffStatus"];
  handoff_date: string | Date | null;
  ctms_update_status: string | null;
  etmf_update_status: string | null;
  startup_tracker_status: string | null;
  notes: string | null;
};

function toIso(value: string | Date | null) {
  return value ? new Date(value).toISOString() : null;
}

function toAssessment(row: AssessmentRow): FeasibilityAssessment {
  return {
    assessmentId: row.assessment_id,
    sourceStudyId: row.source_study_id,
    protocolNumber: row.protocol_number,
    protocolVersion: row.protocol_version,
    assessmentName: row.assessment_name,
    assessmentScope: row.assessment_scope,
    assessmentStatus: row.assessment_status,
    requestedBy: row.requested_by,
    assessmentOwner: row.assessment_owner,
    targetDecisionDate: toIso(row.target_decision_date),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString()
  };
}

function toDocument(row: DocumentRow): AssessmentDocument {
  const available = row.status !== "Missing";
  return {
    assessmentDocumentId: row.assessment_document_id,
    assessmentId: row.assessment_id,
    documentRequirementId: row.document_requirement_id,
    documentName: row.document_name,
    protocolRequired: row.protocol_required,
    finalSelectionRequired: row.final_selection_required,
    status: row.status,
    owner: row.owner,
    evidenceLink: row.evidence_link,
    versionDate: toIso(row.version_date),
    notes: row.notes,
    available,
    gateImpact: row.final_selection_required
      ? "Final site selection"
      : row.protocol_required
        ? "Protocol feasibility"
        : "Reference only"
  };
}

const toProgram = (row: ProgramRow): ProgramFeasibilityItem => ({
  programFeasibilityItemId: row.program_feasibility_item_id,
  assessmentId: row.assessment_id,
  checkName: row.check_name,
  weight: Number(row.weight),
  score: Number(row.score),
  confidenceLevel: row.confidence_level,
  evidenceRequired: row.evidence_required,
  evidenceStatus: row.evidence_status,
  findingSummary: row.finding_summary,
  riskLevel: row.risk_level,
  blockerFlag: row.blocker_flag,
  mitigationAction: row.mitigation_action,
  owner: row.owner
});

const toSite = (row: SiteRow): SiteMaster => ({
  siteId: row.site_id,
  sourceStudyId: row.source_study_id,
  facilityName: row.facility_name,
  country: row.country,
  city: row.city,
  siteType: row.site_type,
  piName: row.pi_name,
  piSpecialty: row.pi_specialty,
  preferredSiteFlag: row.preferred_site_flag,
  priorSponsorExperience: row.prior_sponsor_experience,
  diversityReach: row.diversity_reach,
  contactStatus: row.contact_status
});

const toCapability = (row: CapabilityRow): SiteCapabilityAssessment => ({
  capabilityAssessmentId: row.capability_assessment_id,
  assessmentId: row.assessment_id,
  siteId: row.site_id,
  crcSupport: row.crc_support,
  crcFte: row.crc_fte === null ? null : Number(row.crc_fte),
  piAvailability: row.pi_availability,
  pharmacyAvailable: row.pharmacy_available,
  storageCapability: row.storage_capability,
  centrifugeAvailable: row.centrifuge_available,
  sampleProcessingAvailable: row.sample_processing_available,
  imagingAvailable: row.imaging_available,
  centralLabShippingAvailable: row.central_lab_shipping_available,
  edcExperience: row.edc_experience,
  esourceReadiness: row.esource_readiness,
  remoteMonitoringReadiness: row.remote_monitoring_readiness
});

const toPerformance = (row: PerformanceRow): SitePerformanceProfile => ({
  performanceProfileId: row.performance_profile_id,
  assessmentId: row.assessment_id,
  siteId: row.site_id,
  startupDays: row.startup_days,
  performanceScore: row.performance_score === null ? null : Number(row.performance_score),
  startupReadinessScore:
    row.startup_readiness_score === null ? null : Number(row.startup_readiness_score),
  qualityScore: row.quality_score === null ? null : Number(row.quality_score),
  enrollmentScore: row.enrollment_score === null ? null : Number(row.enrollment_score),
  notes: row.notes
});

const toProtocol = (row: ProtocolRow): ProtocolSiteAssessment => ({
  protocolSiteAssessmentId: row.protocol_site_assessment_id,
  assessmentId: row.assessment_id,
  siteId: row.site_id,
  estimatedTotalPatients: row.estimated_total_patients,
  estimatedEligiblePatients: row.estimated_eligible_patients,
  expectedScreeningsPerMonth:
    row.expected_screenings_per_month === null ? null : Number(row.expected_screenings_per_month),
  expectedRandomizationsPerMonth:
    row.expected_randomizations_per_month === null
      ? null
      : Number(row.expected_randomizations_per_month),
  expectedScreenFailureRate:
    row.expected_screen_failure_rate === null ? null : Number(row.expected_screen_failure_rate),
  expectedDropoutRate:
    row.expected_dropout_rate === null ? null : Number(row.expected_dropout_rate),
  competingTrialsCount: row.competing_trials_count,
  referralNetworkStrength: row.referral_network_strength,
  recruitmentPlanQuality: row.recruitment_plan_quality,
  siteInterestLevel: row.site_interest_level,
  patientEstimateConfidence: row.patient_estimate_confidence,
  procedureFit: row.procedure_fit,
  labFit: row.lab_fit,
  pharmacyFit: row.pharmacy_fit,
  imagingFit: row.imaging_fit
});

const toEvidence = (row: EvidenceRow): FeasibilityEvidence => ({
  evidenceId: row.evidence_id,
  assessmentId: row.assessment_id,
  entityType: row.entity_type,
  entityId: row.entity_id,
  evidenceType: row.evidence_type,
  evidenceSource: row.evidence_source,
  evidenceLink: row.evidence_link,
  evidenceOwner: row.evidence_owner,
  evidenceVersionDate: toIso(row.evidence_version_date),
  confidenceLevel: row.confidence_level,
  supportsCheck: row.supports_check,
  status: row.status
});

const toBlocker = (row: BlockerRow): FeasibilityBlocker => ({
  blockerId: row.blocker_id,
  assessmentId: row.assessment_id,
  entityType: row.entity_type,
  entityId: row.entity_id,
  blockerType: row.blocker_type,
  severity: row.severity,
  blockerReason: row.blocker_reason,
  mitigationAction: row.mitigation_action,
  mitigationOwner: row.mitigation_owner,
  mitigationDueDate: toIso(row.mitigation_due_date),
  mitigationStatus: row.mitigation_status,
  reassessmentRequired: row.reassessment_required,
  closedAt: toIso(row.closed_at)
});

const toGovernance = (row: GovernanceRow): GovernanceDecision => ({
  decisionId: row.decision_id,
  assessmentId: row.assessment_id,
  decisionFor: row.decision_for,
  decisionType: row.decision_type,
  decisionStatus: row.decision_status,
  approvedBy: row.approved_by,
  decisionDate: toIso(row.decision_date),
  decisionRationale: row.decision_rationale,
  conditions: row.conditions
});

const toHandoff = (row: HandoffRow): HandoffPackage => ({
  handoffId: row.handoff_id,
  assessmentId: row.assessment_id,
  handoffTargetSystem: row.handoff_target_system,
  handoffPackageType: row.handoff_package_type,
  handoffOwner: row.handoff_owner,
  handoffStatus: row.handoff_status,
  handoffDate: toIso(row.handoff_date),
  ctmsUpdateStatus: row.ctms_update_status,
  etmfUpdateStatus: row.etmf_update_status,
  startupTrackerStatus: row.startup_tracker_status,
  notes: row.notes
});

export async function fetchLatestAssessment(sourceStudyId: string) {
  const result = await query<AssessmentRow>(
    `
      select *
      from clinspace.feasibility_assessments
      where source_study_id = $1
      order by updated_at desc
      limit 1
    `,
    [sourceStudyId]
  );
  return result.rows[0] ? toAssessment(result.rows[0]) : null;
}

export async function insertAssessment(input: Omit<FeasibilityAssessment, "assessmentId" | "createdAt" | "updatedAt">) {
  const result = await query<AssessmentRow>(
    `
      insert into clinspace.feasibility_assessments (
        source_study_id, protocol_number, protocol_version, assessment_name,
        assessment_scope, assessment_status, requested_by, assessment_owner, target_decision_date
      )
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      returning *
    `,
    [
      input.sourceStudyId,
      input.protocolNumber,
      input.protocolVersion,
      input.assessmentName,
      input.assessmentScope,
      input.assessmentStatus,
      input.requestedBy,
      input.assessmentOwner,
      input.targetDecisionDate
    ]
  );
  return toAssessment(result.rows[0]);
}

export async function updateAssessment(assessmentId: string, status: FeasibilityAssessment["assessmentStatus"]) {
  const result = await query<AssessmentRow>(
    `
      update clinspace.feasibility_assessments
      set assessment_status = $2
      where assessment_id = $1
      returning *
    `,
    [assessmentId, status]
  );
  return result.rows[0] ? toAssessment(result.rows[0]) : null;
}

export async function fetchAssessmentDocuments(assessmentId: string) {
  const result = await query<DocumentRow>(
    `
      select
        ad.assessment_document_id,
        ad.assessment_id,
        ad.document_requirement_id,
        dr.document_name,
        ad.protocol_required,
        ad.final_selection_required,
        ad.status,
        ad.owner,
        ad.evidence_link,
        ad.version_date,
        ad.notes
      from clinspace.assessment_documents ad
      join clinspace.document_requirements dr
        on dr.document_requirement_id = ad.document_requirement_id
      where ad.assessment_id = $1
      order by dr.document_name
    `,
    [assessmentId]
  );
  return result.rows.map(toDocument);
}

export async function updateAssessmentDocument(
  assessmentDocumentId: string,
  status: AssessmentDocument["status"],
  owner?: string | null,
  evidenceLink?: string | null
) {
  const result = await query<DocumentRow>(
    `
      update clinspace.assessment_documents ad
      set status = $2,
          owner = coalesce($3, ad.owner),
          evidence_link = coalesce($4, ad.evidence_link)
      from clinspace.document_requirements dr
      where ad.assessment_document_id = $1
        and dr.document_requirement_id = ad.document_requirement_id
      returning
        ad.assessment_document_id,
        ad.assessment_id,
        ad.document_requirement_id,
        dr.document_name,
        ad.protocol_required,
        ad.final_selection_required,
        ad.status,
        ad.owner,
        ad.evidence_link,
        ad.version_date,
        ad.notes
    `,
    [assessmentDocumentId, status, owner ?? null, evidenceLink ?? null]
  );
  return result.rows[0] ? toDocument(result.rows[0]) : null;
}

export async function fetchProgramFeasibilityItems(assessmentId: string) {
  const result = await query<ProgramRow>(
    `select * from clinspace.program_feasibility_items where assessment_id = $1 order by check_name`,
    [assessmentId]
  );
  return result.rows.map(toProgram);
}

export async function fetchSiteMaster(sourceStudyId: string) {
  const result = await query<SiteRow>(
    `select * from clinspace.site_master where source_study_id = $1 order by facility_name`,
    [sourceStudyId]
  );
  return result.rows.map(toSite);
}

export async function fetchSiteCapabilityAssessments(assessmentId: string) {
  const result = await query<CapabilityRow>(
    `select * from clinspace.site_capability_assessments where assessment_id = $1`,
    [assessmentId]
  );
  return result.rows.map(toCapability);
}

export async function fetchSitePerformanceProfiles(assessmentId: string) {
  const result = await query<PerformanceRow>(
    `select * from clinspace.site_performance_profiles where assessment_id = $1`,
    [assessmentId]
  );
  return result.rows.map(toPerformance);
}

export async function fetchProtocolSiteAssessments(assessmentId: string) {
  const result = await query<ProtocolRow>(
    `select * from clinspace.protocol_site_assessments where assessment_id = $1`,
    [assessmentId]
  );
  return result.rows.map(toProtocol);
}

export async function fetchFeasibilityEvidence(assessmentId: string) {
  const result = await query<EvidenceRow>(
    `select * from clinspace.feasibility_evidence where assessment_id = $1 order by created_at desc`,
    [assessmentId]
  );
  return result.rows.map(toEvidence);
}

export async function fetchFeasibilityBlockers(assessmentId: string) {
  const result = await query<BlockerRow>(
    `select * from clinspace.feasibility_blockers where assessment_id = $1 order by severity desc, created_at desc`,
    [assessmentId]
  );
  return result.rows.map(toBlocker);
}

export async function updateFeasibilityBlocker(blockerId: string, status: FeasibilityBlocker["mitigationStatus"]) {
  const result = await query<BlockerRow>(
    `
      update clinspace.feasibility_blockers
      set mitigation_status = $2,
          closed_at = case when $2 = 'Closed' then now() else closed_at end
      where blocker_id = $1
      returning *
    `,
    [blockerId, status]
  );
  return result.rows[0] ? toBlocker(result.rows[0]) : null;
}

export async function fetchGovernanceDecisions(assessmentId: string) {
  const result = await query<GovernanceRow>(
    `select * from clinspace.governance_decisions where assessment_id = $1 order by created_at desc`,
    [assessmentId]
  );
  return result.rows.map(toGovernance);
}

export async function insertGovernanceDecision(
  input: Omit<GovernanceDecision, "decisionId">
) {
  const result = await query<GovernanceRow>(
    `
      insert into clinspace.governance_decisions (
        assessment_id, decision_for, decision_type, decision_status,
        approved_by, decision_date, decision_rationale, conditions
      )
      values ($1,$2,$3,$4,$5,$6,$7,$8)
      returning *
    `,
    [
      input.assessmentId,
      input.decisionFor,
      input.decisionType,
      input.decisionStatus,
      input.approvedBy,
      input.decisionDate,
      input.decisionRationale,
      input.conditions
    ]
  );
  return toGovernance(result.rows[0]);
}

export async function updateGovernanceDecision(decisionId: string, status: GovernanceDecision["decisionStatus"]) {
  const result = await query<GovernanceRow>(
    `
      update clinspace.governance_decisions
      set decision_status = $2
      where decision_id = $1
      returning *
    `,
    [decisionId, status]
  );
  return result.rows[0] ? toGovernance(result.rows[0]) : null;
}

export async function fetchHandoffPackages(assessmentId: string) {
  const result = await query<HandoffRow>(
    `select * from clinspace.handoff_packages where assessment_id = $1 order by created_at desc`,
    [assessmentId]
  );
  return result.rows.map(toHandoff);
}

export async function updateHandoffPackage(
  handoffId: string,
  status: HandoffPackage["handoffStatus"],
  ctmsStatus?: string | null,
  etmfStatus?: string | null,
  startupStatus?: string | null
) {
  const result = await query<HandoffRow>(
    `update clinspace.handoff_packages
     set handoff_status = $2,
         ctms_update_status = coalesce($3, ctms_update_status),
         etmf_update_status = coalesce($4, etmf_update_status),
         startup_tracker_status = coalesce($5, startup_tracker_status),
         handoff_date = case when $2 in ('Sent','Accepted','Closed / not applicable') then now() else handoff_date end
     where handoff_id = $1
     returning *`,
    [handoffId, status, ctmsStatus ?? null, etmfStatus ?? null, startupStatus ?? null]
  );
  return result.rows[0] ? toHandoff(result.rows[0]) : null;
}

export async function insertFeasibilityEvidence(input: {
  assessmentId: string;
  entityType: string;
  entityId: string;
  evidenceType: string;
  evidenceSource: string;
  evidenceLink: string | null;
  evidenceOwner: string | null;
  confidenceLevel: FeasibilityEvidence["confidenceLevel"];
  supportsCheck: string | null;
  status: string;
}) {
  const result = await query<EvidenceRow>(
    `insert into clinspace.feasibility_evidence
       (assessment_id, entity_type, entity_id, evidence_type, evidence_source,
        evidence_link, evidence_owner, confidence_level, supports_check, status,
        evidence_version_date)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())
     returning *`,
    [
      input.assessmentId, input.entityType, input.entityId, input.evidenceType,
      input.evidenceSource, input.evidenceLink, input.evidenceOwner,
      input.confidenceLevel, input.supportsCheck, input.status
    ]
  );
  return result.rows[0] ? toEvidence(result.rows[0]) : null;
}

export async function upsertSiteCapabilityAssessment(input: {
  assessmentId: string;
  siteId: string;
  crcSupport: string | null;
  crcFte: number | null;
  piAvailability: string | null;
  pharmacyAvailable: boolean | null;
  storageCapability: string | null;
  centrifugeAvailable: boolean | null;
  sampleProcessingAvailable: boolean | null;
  imagingAvailable: string | null;
  centralLabShippingAvailable: boolean | null;
  edcExperience: string | null;
  esourceReadiness: string | null;
  remoteMonitoringReadiness: string | null;
}) {
  const result = await query<CapabilityRow>(
    `insert into clinspace.site_capability_assessments
       (assessment_id, site_id, crc_support, crc_fte, pi_availability, pharmacy_available,
        storage_capability, centrifuge_available, sample_processing_available, imaging_available,
        central_lab_shipping_available, edc_experience, esource_readiness, remote_monitoring_readiness)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     on conflict (assessment_id, site_id) do update set
       crc_support = excluded.crc_support,
       crc_fte = excluded.crc_fte,
       pi_availability = excluded.pi_availability,
       pharmacy_available = excluded.pharmacy_available,
       storage_capability = excluded.storage_capability,
       centrifuge_available = excluded.centrifuge_available,
       sample_processing_available = excluded.sample_processing_available,
       imaging_available = excluded.imaging_available,
       central_lab_shipping_available = excluded.central_lab_shipping_available,
       edc_experience = excluded.edc_experience,
       esource_readiness = excluded.esource_readiness,
       remote_monitoring_readiness = excluded.remote_monitoring_readiness
     returning *`,
    [
      input.assessmentId, input.siteId, input.crcSupport, input.crcFte, input.piAvailability,
      input.pharmacyAvailable, input.storageCapability, input.centrifugeAvailable,
      input.sampleProcessingAvailable, input.imagingAvailable, input.centralLabShippingAvailable,
      input.edcExperience, input.esourceReadiness, input.remoteMonitoringReadiness
    ]
  );
  return result.rows[0] ? toCapability(result.rows[0]) : null;
}

export async function upsertProtocolSiteAssessment(input: {
  assessmentId: string;
  siteId: string;
  estimatedEligiblePatients: number | null;
  expectedRandomizationsPerMonth: number | null;
  expectedScreenFailureRate: number | null;
  expectedDropoutRate: number | null;
  competingTrialsCount: number | null;
  siteInterestLevel: string | null;
  patientEstimateConfidence: ProtocolSiteAssessment["patientEstimateConfidence"] | null;
  procedureFit: string | null;
  labFit: string | null;
  pharmacyFit: string | null;
  imagingFit: string | null;
  recruitmentPlanQuality: string | null;
}) {
  const result = await query<ProtocolRow>(
    `insert into clinspace.protocol_site_assessments
       (assessment_id, site_id, estimated_eligible_patients,
        expected_randomizations_per_month, expected_screen_failure_rate, expected_dropout_rate,
        competing_trials_count, site_interest_level, patient_estimate_confidence,
        procedure_fit, lab_fit, pharmacy_fit, imaging_fit, recruitment_plan_quality)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     on conflict (assessment_id, site_id) do update set
       estimated_eligible_patients = excluded.estimated_eligible_patients,
       expected_randomizations_per_month = excluded.expected_randomizations_per_month,
       expected_screen_failure_rate = excluded.expected_screen_failure_rate,
       expected_dropout_rate = excluded.expected_dropout_rate,
       competing_trials_count = excluded.competing_trials_count,
       site_interest_level = excluded.site_interest_level,
       patient_estimate_confidence = excluded.patient_estimate_confidence,
       procedure_fit = excluded.procedure_fit,
       lab_fit = excluded.lab_fit,
       pharmacy_fit = excluded.pharmacy_fit,
       imaging_fit = excluded.imaging_fit,
       recruitment_plan_quality = excluded.recruitment_plan_quality
     returning *`,
    [
      input.assessmentId, input.siteId, input.estimatedEligiblePatients,
      input.expectedRandomizationsPerMonth, input.expectedScreenFailureRate, input.expectedDropoutRate,
      input.competingTrialsCount, input.siteInterestLevel, input.patientEstimateConfidence,
      input.procedureFit, input.labFit, input.pharmacyFit, input.imagingFit, input.recruitmentPlanQuality
    ]
  );
  return result.rows[0] ? toProtocol(result.rows[0]) : null;
}
