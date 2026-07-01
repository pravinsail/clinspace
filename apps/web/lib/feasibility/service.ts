import { isDatabaseConfigured } from "@/lib/db";
import { deriveRuleBlockers } from "@/lib/feasibility/blocker-rules";
import { buildDocumentGateStatus } from "@/lib/feasibility/document-gates";
import {
  getMockAssessment,
  getMockBlockers,
  getMockCapabilities,
  getMockDocuments,
  getMockEvidence,
  getMockGovernance,
  getMockHandoff,
  getMockPerformance,
  getMockProgramItems,
  getMockProtocolAssessments,
  getMockSites
} from "@/lib/feasibility/mock-data";
import {
  fetchAssessmentDocuments,
  fetchFeasibilityBlockers,
  fetchFeasibilityEvidence,
  fetchGovernanceDecisions,
  fetchHandoffPackages,
  fetchLatestAssessment,
  fetchProgramFeasibilityItems,
  fetchProtocolSiteAssessments,
  fetchSiteCapabilityAssessments,
  fetchSiteMaster,
  fetchSitePerformanceProfiles
} from "@/lib/feasibility/queries";
import { buildProgramGateStatus } from "@/lib/feasibility/program-scoring";
import { buildSiteRecommendation } from "@/lib/feasibility/site-scoring";
import type {
  AssessmentReadinessSnapshot,
  FeasibilityAssessment,
  FeasibilityBlocker,
  FeasibilityWorkspaceSnapshot
} from "@/lib/feasibility/types";
import { getStudyDetailSnapshot } from "@/lib/study-service";
import { getWorkspaceSnapshot } from "@/lib/workspace-service";

function buildNextAction(readiness: AssessmentReadinessSnapshot) {
  if (!readiness.documentGate.finalSelectionGate) {
    return `Close missing final-selection documents: ${readiness.documentGate.finalSelectionMissing.join(", ")}`;
  }

  if (readiness.blockerSummary.openCount > 0) {
    return "Mitigate open blockers before final decision.";
  }

  if (readiness.programGate.gate !== "Yes") {
    return "Refresh program evidence and risks before governance review.";
  }

  return "Prepare governance decision and startup handoff package.";
}

function buildReadiness(
  assessment: FeasibilityAssessment,
  workspace: NonNullable<Awaited<ReturnType<typeof getWorkspaceSnapshot>>>["workspace"],
  snapshot: Omit<FeasibilityWorkspaceSnapshot, "assessment" | "readiness" | "derivedBlockers">
): { readiness: AssessmentReadinessSnapshot; derivedBlockers: FeasibilityBlocker[] } {
  const documentGate = buildDocumentGateStatus(snapshot.documents);
  const programGate = buildProgramGateStatus(snapshot.programItems);
  const derivedBlockers = deriveRuleBlockers(
    workspace,
    snapshot.documents,
    snapshot.sites.flatMap((item) => (item.capability ? [item.capability] : [])),
    snapshot.sites.flatMap((item) => (item.protocol ? [item.protocol] : [])),
    snapshot.evidence
  );
  const blockers = [...snapshot.blockers, ...derivedBlockers];
  const siteRecommendations = snapshot.sites
    .map((item) =>
      buildSiteRecommendation(
        item.site,
        item.capability,
        item.performance,
        item.protocol,
        blockers,
        documentGate
      )
    )
    .sort((left, right) => right.weightedScore - left.weightedScore);
  const openBlockers = blockers.filter((item) => item.mitigationStatus !== "Closed");

  const readinessStatus: AssessmentReadinessSnapshot["readinessStatus"] =
    !documentGate.finalSelectionGate || openBlockers.length > 0 || programGate.gate === "No"
      ? "Blocked"
      : "Ready for Decision";

  const blockerSummary = {
    openCount: openBlockers.length,
    criticalCount: openBlockers.filter((item) => item.severity === "Critical").length,
    topBlockers: openBlockers.slice(0, 3)
  };

  const provisional: AssessmentReadinessSnapshot = {
    assessment,
    documentGate,
    programGate,
    blockerSummary,
    siteRecommendations,
    readinessStatus,
    nextAction: ""
  };

  return {
    readiness: { ...provisional, nextAction: buildNextAction(provisional) },
    derivedBlockers
  };
}

async function buildDatabaseSnapshot(sourceStudyId: string) {
  const assessment = await fetchLatestAssessment(sourceStudyId);
  if (!assessment) {
    return null;
  }
  const workspaceSnapshot = await getWorkspaceSnapshot(sourceStudyId);
  if (!workspaceSnapshot) {
    return null;
  }

  const [documents, programItems, sites, capabilities, performance, protocol, evidence, blockers, governance, handoff] =
    await Promise.all([
      fetchAssessmentDocuments(assessment.assessmentId),
      fetchProgramFeasibilityItems(assessment.assessmentId),
      fetchSiteMaster(sourceStudyId),
      fetchSiteCapabilityAssessments(assessment.assessmentId),
      fetchSitePerformanceProfiles(assessment.assessmentId),
      fetchProtocolSiteAssessments(assessment.assessmentId),
      fetchFeasibilityEvidence(assessment.assessmentId),
      fetchFeasibilityBlockers(assessment.assessmentId),
      fetchGovernanceDecisions(assessment.assessmentId),
      fetchHandoffPackages(assessment.assessmentId)
    ]);

  const siteRows = sites.map((site) => ({
    site,
    capability: capabilities.find((item) => item.siteId === site.siteId) ?? null,
    performance: performance.find((item) => item.siteId === site.siteId) ?? null,
    protocol: protocol.find((item) => item.siteId === site.siteId) ?? null,
    recommendation: null
  }));

  const base = {
    documents,
    programItems,
    sites: siteRows,
    evidence,
    blockers,
    governance,
    handoff
  };

  const { readiness, derivedBlockers } = buildReadiness(assessment, workspaceSnapshot.workspace, base);

  return {
    assessment,
    ...base,
    derivedBlockers,
    readiness
  } satisfies FeasibilityWorkspaceSnapshot;
}

async function buildMockSnapshot(sourceStudyId: string) {
  const assessment = getMockAssessment(sourceStudyId);
  if (!assessment) {
    return null;
  }
  const workspaceSnapshot = await getWorkspaceSnapshot(sourceStudyId);
  if (!workspaceSnapshot) {
    return null;
  }

  const documents = getMockDocuments(assessment.assessmentId);
  const programItems = getMockProgramItems(assessment.assessmentId);
  const sites = getMockSites(sourceStudyId);
  const capabilities = getMockCapabilities(assessment.assessmentId);
  const performance = getMockPerformance(assessment.assessmentId);
  const protocol = getMockProtocolAssessments(assessment.assessmentId);
  const evidence = getMockEvidence(assessment.assessmentId);
  const blockers = getMockBlockers(assessment.assessmentId);
  const governance = getMockGovernance(assessment.assessmentId);
  const handoff = getMockHandoff(assessment.assessmentId);

  const siteRows = sites.map((site) => ({
    site,
    capability: capabilities.find((item) => item.siteId === site.siteId) ?? null,
    performance: performance.find((item) => item.siteId === site.siteId) ?? null,
    protocol: protocol.find((item) => item.siteId === site.siteId) ?? null,
    recommendation: null
  }));

  const base = {
    documents,
    programItems,
    sites: siteRows,
    evidence,
    blockers,
    governance,
    handoff
  };

  const { readiness, derivedBlockers } = buildReadiness(assessment, workspaceSnapshot.workspace, base);

  return {
    assessment,
    ...base,
    derivedBlockers,
    readiness
  } satisfies FeasibilityWorkspaceSnapshot;
}

export async function getFeasibilityWorkspaceSnapshot(sourceStudyId: string) {
  const study = await getStudyDetailSnapshot(sourceStudyId);
  if (!study) {
    return null;
  }

  if (isDatabaseConfigured()) {
    try {
      const dbSnapshot = await buildDatabaseSnapshot(sourceStudyId);
      if (dbSnapshot) {
        return {
          ...dbSnapshot,
          study: study.study,
          source: "database" as const
        };
      }
    } catch (error) {
      console.error("Failed to load feasibility workspace from database.", error);
    }
  }

  const mockSnapshot = await buildMockSnapshot(sourceStudyId);
  if (!mockSnapshot) {
    return null;
  }

  return {
    ...mockSnapshot,
    study: study.study,
    source: "mock" as const
  };
}
