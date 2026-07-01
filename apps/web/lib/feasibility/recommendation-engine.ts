import type { DocumentGateStatus, Recommendation } from "@/lib/feasibility/types";

export function recommendSite(
  documentGate: DocumentGateStatus,
  hardBlocker: boolean,
  weightedScore: number
): Recommendation {
  if (!documentGate.finalSelectionGate) {
    return "Deferred - docs incomplete";
  }

  if (hardBlocker) {
    return "Do not select";
  }

  if (weightedScore >= 4) {
    return "Select";
  }

  if (weightedScore >= 3) {
    return "Consider with mitigation";
  }

  if (weightedScore >= 2.25) {
    return "Further review";
  }

  return "Do not select";
}
