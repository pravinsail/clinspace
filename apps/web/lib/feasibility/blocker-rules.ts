import type {
  AssessmentDocument,
  FeasibilityBlocker,
  FeasibilityEvidence,
  ProtocolSiteAssessment,
  SiteCapabilityAssessment
} from "@/lib/feasibility/types";
import type { StudyWorkspaceAssumption } from "@/lib/workspace";

export function deriveRuleBlockers(
  workspace: StudyWorkspaceAssumption,
  documents: AssessmentDocument[],
  capabilities: SiteCapabilityAssessment[],
  protocols: ProtocolSiteAssessment[],
  evidence: FeasibilityEvidence[]
): FeasibilityBlocker[] {
  const blockers: FeasibilityBlocker[] = [];

  if (documents.some((document) => document.finalSelectionRequired && !document.available)) {
    blockers.push({
      blockerId: "rule-final-docs",
      assessmentId: documents[0]?.assessmentId ?? "",
      entityType: "assessment",
      entityId: "final-selection-gate",
      blockerType: "Missing final-selection document gate",
      severity: "Critical",
      blockerReason: "One or more final-selection documents are incomplete.",
      mitigationAction: "Complete final-selection document package before site recommendation.",
      mitigationOwner: "Feasibility lead",
      mitigationDueDate: null,
      mitigationStatus: "Open",
      reassessmentRequired: true,
      closedAt: null
    });
  }

  for (const capability of capabilities) {
    if (workspace.pharmacyRequired && capability.pharmacyAvailable === false) {
      blockers.push(makeCapabilityBlocker(capability, "Pharmacy required but unavailable"));
    }
    if (workspace.centralLabRequired && capability.centralLabShippingAvailable === false) {
      blockers.push(makeCapabilityBlocker(capability, "Central lab shipping required but unsupported"));
    }
    if (
      workspace.imagingRequired &&
      workspace.imagingRequired !== "None" &&
      capability.imagingAvailable &&
      capability.imagingAvailable !== workspace.imagingRequired &&
      capability.imagingAvailable !== "Both"
    ) {
      blockers.push(makeCapabilityBlocker(capability, "Imaging required but unavailable"));
    }
    if (
      workspace.storageRequirement &&
      workspace.storageRequirement.toUpperCase().includes("80") &&
      capability.storageCapability !== "-80C" &&
      capability.storageCapability !== "LN2"
    ) {
      blockers.push(makeCapabilityBlocker(capability, "Ultra-cold storage required but unavailable"));
    }
    if (capability.piAvailability === "Low") {
      blockers.push(makeCapabilityBlocker(capability, "PI availability below minimum"));
    }
  }

  for (const item of protocols) {
    if ((item.estimatedEligiblePatients ?? 0) <= 0) {
      blockers.push(makeProtocolBlocker(item, "No eligible patients identified"));
    }
    if (item.patientEstimateConfidence === "Low") {
      blockers.push(makeProtocolBlocker(item, "Critical patient estimate confidence is too low"));
    }
  }

  for (const item of evidence) {
    if (item.confidenceLevel === "Low" && /protocol|document|program/i.test(item.entityType)) {
      blockers.push({
        blockerId: `rule-evidence-${item.evidenceId}`,
        assessmentId: item.assessmentId,
        entityType: item.entityType,
        entityId: item.entityId,
        blockerType: "Evidence confidence",
        severity: "High",
        blockerReason: "Critical evidence confidence is too low.",
        mitigationAction: "Refresh evidence source or replace with higher-confidence evidence.",
        mitigationOwner: item.evidenceOwner,
        mitigationDueDate: null,
        mitigationStatus: "Open",
        reassessmentRequired: true,
        closedAt: null
      });
    }
  }

  return blockers;
}

function makeCapabilityBlocker(
  capability: SiteCapabilityAssessment,
  blockerReason: string
): FeasibilityBlocker {
  return {
    blockerId: `rule-capability-${capability.siteId}-${blockerReason}`,
    assessmentId: capability.assessmentId,
    entityType: "site",
    entityId: capability.siteId,
    blockerType: "Capability",
    severity: blockerReason.includes("PI") ? "Medium" : "High",
    blockerReason,
    mitigationAction: "Mitigate operational gap or remove site from shortlist.",
    mitigationOwner: "Clinical operations",
    mitigationDueDate: null,
    mitigationStatus: "Open",
    reassessmentRequired: true,
    closedAt: null
  };
}

function makeProtocolBlocker(
  item: ProtocolSiteAssessment,
  blockerReason: string
): FeasibilityBlocker {
  return {
    blockerId: `rule-protocol-${item.siteId}-${blockerReason}`,
    assessmentId: item.assessmentId,
    entityType: "site",
    entityId: item.siteId,
    blockerType: "Protocol fit",
    severity: "High",
    blockerReason,
    mitigationAction: "Reconfirm protocol fit and recruitment evidence before selection.",
    mitigationOwner: "Feasibility lead",
    mitigationDueDate: null,
    mitigationStatus: "Open",
    reassessmentRequired: true,
    closedAt: null
  };
}
