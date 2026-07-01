"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { buildActionFeedbackPath, parseNumericField } from "@/lib/form-utils";
import {
  insertFeasibilityEvidence,
  insertGovernanceDecision,
  updateAssessmentDocument,
  updateFeasibilityBlocker,
  updateGovernanceDecision,
  updateHandoffPackage,
  upsertProtocolSiteAssessment,
  upsertSiteCapabilityAssessment
} from "@/lib/feasibility/queries";
import type {
  AssessmentDocument,
  ConfidenceLevel,
  FeasibilityBlocker,
  GovernanceDecision,
  HandoffPackage,
  ProtocolSiteAssessment
} from "@/lib/feasibility/types";

function revalidate(sourceStudyId: string) {
  revalidatePath(`/studies/${sourceStudyId}/feasibility`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/documents`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/blockers`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/governance`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/handoff`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/evidence`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/sites`);
  revalidatePath(`/studies/${sourceStudyId}/feasibility/protocol`);
}

export async function updateDocumentStatusAction(
  sourceStudyId: string,
  formData: FormData
) {
  if (!isDatabaseConfigured()) return;
  const id = String(formData.get("assessmentDocumentId") ?? "");
  const status = String(formData.get("status") ?? "") as AssessmentDocument["status"];
  const owner = formData.get("owner") as string | null;
  const evidenceLink = formData.get("evidenceLink") as string | null;
  if (!id || !status) return;
  await updateAssessmentDocument(id, status, owner, evidenceLink);
  revalidate(sourceStudyId);
}

export async function updateBlockerStatusAction(
  sourceStudyId: string,
  formData: FormData
) {
  if (!isDatabaseConfigured()) return;
  const id = String(formData.get("blockerId") ?? "");
  const status = String(formData.get("mitigationStatus") ?? "") as FeasibilityBlocker["mitigationStatus"];
  if (!id || !status) return;
  await updateFeasibilityBlocker(id, status);
  revalidate(sourceStudyId);
}

export async function recordGovernanceDecisionAction(
  sourceStudyId: string,
  formData: FormData
) {
  if (!isDatabaseConfigured()) return;
  const assessmentId = String(formData.get("assessmentId") ?? "");
  const decisionId = formData.get("decisionId") as string | null;
  const status = String(formData.get("decisionStatus") ?? "") as GovernanceDecision["decisionStatus"];
  const rationale = String(formData.get("decisionRationale") ?? "");
  const conditions = (formData.get("conditions") as string | null) || null;
  const approvedBy = (formData.get("approvedBy") as string | null) || null;

  if (decisionId) {
    await updateGovernanceDecision(decisionId, status);
  } else {
    const decisionFor = String(formData.get("decisionFor") ?? "Assessment");
    const decisionType = String(formData.get("decisionType") ?? "Review");
    await insertGovernanceDecision({
      assessmentId,
      decisionFor,
      decisionType,
      decisionStatus: status,
      approvedBy: status === "Approved" || status === "Conditional" ? approvedBy : null,
      decisionDate: null,
      decisionRationale: rationale,
      conditions
    });
  }
  revalidate(sourceStudyId);
}

export async function updateHandoffStatusAction(
  sourceStudyId: string,
  formData: FormData
) {
  if (!isDatabaseConfigured()) return;
  const id = String(formData.get("handoffId") ?? "");
  const status = String(formData.get("handoffStatus") ?? "") as HandoffPackage["handoffStatus"];
  const ctms = (formData.get("ctmsUpdateStatus") as string | null) || null;
  const etmf = (formData.get("etmfUpdateStatus") as string | null) || null;
  const startup = (formData.get("startupTrackerStatus") as string | null) || null;
  if (!id || !status) return;
  await updateHandoffPackage(id, status, ctms, etmf, startup);
  revalidate(sourceStudyId);
}

export async function addEvidenceAction(
  sourceStudyId: string,
  formData: FormData
) {
  if (!isDatabaseConfigured()) return;
  const assessmentId = String(formData.get("assessmentId") ?? "");
  const entityType = String(formData.get("entityType") ?? "program");
  const entityId = String(formData.get("entityId") ?? "");
  const evidenceType = String(formData.get("evidenceType") ?? "");
  const evidenceSource = String(formData.get("evidenceSource") ?? "");
  const evidenceLink = (formData.get("evidenceLink") as string | null) || null;
  const evidenceOwner = (formData.get("evidenceOwner") as string | null) || null;
  const confidence = String(formData.get("confidenceLevel") ?? "Medium") as ConfidenceLevel;
  const supportsCheck = (formData.get("supportsCheck") as string | null) || null;
  if (!assessmentId || !evidenceType || !evidenceSource) return;
  await insertFeasibilityEvidence({
    assessmentId,
    entityType,
    entityId,
    evidenceType,
    evidenceSource,
    evidenceLink,
    evidenceOwner,
    confidenceLevel: confidence,
    supportsCheck,
    status: "Available"
  });
  revalidate(sourceStudyId);
}

export async function saveCapabilityAction(
  sourceStudyId: string,
  formData: FormData
) {
  if (!isDatabaseConfigured()) return;
  const assessmentId = String(formData.get("assessmentId") ?? "");
  const siteId = String(formData.get("siteId") ?? "");
  if (!assessmentId || !siteId) return;

  const parseB = (key: string) => {
    const v = formData.get(key);
    if (v === "true") return true;
    if (v === "false") return false;
    return null;
  };
  const parseN = (key: string) => {
    const v = formData.get(key);
    if (!v || v === "") return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  await upsertSiteCapabilityAssessment({
    assessmentId,
    siteId,
    crcSupport: (formData.get("crcSupport") as string | null) || null,
    crcFte: parseN("crcFte"),
    piAvailability: (formData.get("piAvailability") as string | null) || null,
    pharmacyAvailable: parseB("pharmacyAvailable"),
    storageCapability: (formData.get("storageCapability") as string | null) || null,
    centrifugeAvailable: parseB("centrifugeAvailable"),
    sampleProcessingAvailable: parseB("sampleProcessingAvailable"),
    imagingAvailable: (formData.get("imagingAvailable") as string | null) || null,
    centralLabShippingAvailable: parseB("centralLabShippingAvailable"),
    edcExperience: (formData.get("edcExperience") as string | null) || null,
    esourceReadiness: (formData.get("esourceReadiness") as string | null) || null,
    remoteMonitoringReadiness: (formData.get("remoteMonitoringReadiness") as string | null) || null
  });
  revalidate(sourceStudyId);
}

export async function saveProtocolFitAction(
  sourceStudyId: string,
  formData: FormData
) {
  const pathname = `/studies/${sourceStudyId}/feasibility/protocol`;
  if (!isDatabaseConfigured()) {
    redirect(
      buildActionFeedbackPath(
        pathname,
        "protocolFit",
        "failed",
        "Protocol fit updates require a live database connection."
      )
    );
  }

  const assessmentId = String(formData.get("assessmentId") ?? "");
  const siteId = String(formData.get("siteId") ?? "");
  if (!assessmentId || !siteId) {
    redirect(
      buildActionFeedbackPath(
        pathname,
        "protocolFit",
        "failed",
        "Protocol fit update is missing the assessment or site reference."
      )
    );
  }

  const estimatedEligiblePatients = parseNumericField(formData.get("estimatedEligiblePatients"), {
    label: "Eligible Patients",
    min: 0,
    integer: true
  });
  const expectedRandomizationsPerMonth = parseNumericField(
    formData.get("expectedRandomizationsPerMonth"),
    {
      label: "Randomizations Per Month",
      min: 0
    }
  );
  const expectedScreenFailureRate = parseNumericField(
    formData.get("expectedScreenFailureRate"),
    {
      label: "Screen Failure Rate",
      min: 0,
      max: 1
    }
  );
  const expectedDropoutRate = parseNumericField(formData.get("expectedDropoutRate"), {
    label: "Dropout Rate",
    min: 0,
    max: 1
  });
  const competingTrialsCount = parseNumericField(formData.get("competingTrialsCount"), {
    label: "Competing Trials",
    min: 0,
    integer: true
  });

  const validationErrors = [
    estimatedEligiblePatients.error,
    expectedRandomizationsPerMonth.error,
    expectedScreenFailureRate.error,
    expectedDropoutRate.error,
    competingTrialsCount.error
  ].filter((error): error is string => Boolean(error));

  if (validationErrors.length > 0) {
    redirect(
      buildActionFeedbackPath(pathname, "protocolFit", "validation", validationErrors.join(" "))
    );
  }

  try {
    await upsertProtocolSiteAssessment({
      assessmentId,
      siteId,
      estimatedEligiblePatients: estimatedEligiblePatients.value,
      expectedRandomizationsPerMonth: expectedRandomizationsPerMonth.value,
      expectedScreenFailureRate: expectedScreenFailureRate.value,
      expectedDropoutRate: expectedDropoutRate.value,
      competingTrialsCount: competingTrialsCount.value,
      siteInterestLevel: (formData.get("siteInterestLevel") as string | null) || null,
      patientEstimateConfidence:
        (formData.get(
          "patientEstimateConfidence"
        ) as ProtocolSiteAssessment["patientEstimateConfidence"] | null) || null,
      procedureFit: (formData.get("procedureFit") as string | null) || null,
      labFit: (formData.get("labFit") as string | null) || null,
      pharmacyFit: (formData.get("pharmacyFit") as string | null) || null,
      imagingFit: (formData.get("imagingFit") as string | null) || null,
      recruitmentPlanQuality: (formData.get("recruitmentPlanQuality") as string | null) || null
    });
    revalidate(sourceStudyId);
  } catch (error) {
    console.error("Failed to save protocol fit assessment.", error);
    redirect(
      buildActionFeedbackPath(
        pathname,
        "protocolFit",
        "failed",
        "Protocol fit assessment could not be saved."
      )
    );
  }

  redirect(
    buildActionFeedbackPath(
      pathname,
      "protocolFit",
      "saved",
      "Protocol fit assessment was saved successfully."
    )
  );
}
