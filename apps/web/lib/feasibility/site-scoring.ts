import type {
  DocumentGateStatus,
  FeasibilityBlocker,
  ProtocolSiteAssessment,
  SiteCapabilityAssessment,
  SiteMaster,
  SitePerformanceProfile,
  SiteRecommendation
} from "@/lib/feasibility/types";
import { recommendSite } from "@/lib/feasibility/recommendation-engine";

const WEIGHTS = {
  patientAccess: 0.25,
  protocolFit: 0.2,
  performance: 0.15,
  startupReadiness: 0.15,
  capacity: 0.15,
  strategic: 0.1
};

function round(value: number, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

function normalizeFivePoint(value: number | null | undefined) {
  return Math.max(0, Math.min(5, value ?? 0));
}

export function buildSiteRecommendation(
  site: SiteMaster,
  capability: SiteCapabilityAssessment | null,
  performance: SitePerformanceProfile | null,
  protocol: ProtocolSiteAssessment | null,
  blockers: FeasibilityBlocker[],
  documentGate: DocumentGateStatus
): SiteRecommendation {
  const patientAccessScore = normalizeFivePoint(
    protocol?.expectedRandomizationsPerMonth ? protocol.expectedRandomizationsPerMonth * 2.5 : 0
  );
  const protocolFitScore = normalizeFivePoint(
    scoreFit(protocol?.procedureFit) +
      scoreFit(protocol?.labFit) +
      scoreFit(protocol?.pharmacyFit) +
      scoreFit(protocol?.imagingFit)
  );
  const performanceScore = normalizeFivePoint(performance?.performanceScore);
  const startupReadinessScore = normalizeFivePoint(performance?.startupReadinessScore);
  const capacityScore = normalizeFivePoint(
    scoreFit(capability?.crcSupport) +
      scoreAvailability(capability?.piAvailability) +
      scoreAvailability(capability?.esourceReadiness)
  );
  const strategicScore = normalizeFivePoint(
    (site.preferredSiteFlag ? 2 : 0) +
      (site.priorSponsorExperience ? 1.5 : 0) +
      (site.diversityReach === "High" ? 1.5 : site.diversityReach === "Medium" ? 1 : 0)
  );
  const weightedScore = round(
    patientAccessScore * WEIGHTS.patientAccess +
      protocolFitScore * WEIGHTS.protocolFit +
      performanceScore * WEIGHTS.performance +
      startupReadinessScore * WEIGHTS.startupReadiness +
      capacityScore * WEIGHTS.capacity +
      strategicScore * WEIGHTS.strategic
  );

  const hardBlockerReasons = blockers
    .filter((blocker) => blocker.entityId === site.siteId && blocker.mitigationStatus !== "Closed")
    .map((blocker) => blocker.blockerReason);
  const hardBlocker = hardBlockerReasons.length > 0;

  return {
    siteId: site.siteId,
    facilityName: site.facilityName,
    country: site.country,
    weightedScore,
    patientAccessScore,
    protocolFitScore,
    performanceScore,
    startupReadinessScore,
    capacityScore,
    strategicScore,
    recommendation: recommendSite(documentGate, hardBlocker, weightedScore),
    hardBlocker,
    hardBlockerReasons
  };
}

function scoreFit(value: string | null | undefined) {
  if (!value) {
    return 0;
  }
  if (value === "Full" || value === "Yes" || value === "Strong") {
    return 1.25;
  }
  if (value === "Partial" || value === "Good" || value === "Medium") {
    return 0.75;
  }
  return 0;
}

function scoreAvailability(value: string | null | undefined) {
  if (!value) {
    return 0;
  }
  if (value === "High" || value === "Yes") {
    return 1.5;
  }
  if (value === "Medium" || value === "Partial") {
    return 1;
  }
  if (value === "Low") {
    return 0.5;
  }
  return 0;
}
