import type { ProgramFeasibilityItem, ProgramGateStatus } from "@/lib/feasibility/types";

const PROGRAM_SELECT_THRESHOLD = 3.5;
const PROGRAM_CONDITIONAL_THRESHOLD = 2.75;

function round(value: number, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function buildProgramGateStatus(items: ProgramFeasibilityItem[]): ProgramGateStatus {
  if (items.length === 0) {
    return {
      weightedScore: 0,
      blockerPresent: false,
      gate: "No",
      topRisks: []
    };
  }

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const weightedScore = round(
    totalWeight > 0
      ? items.reduce((sum, item) => sum + item.weight * item.score, 0) / totalWeight
      : items.reduce((sum, item) => sum + item.score, 0) / items.length
  );
  const blockerPresent = items.some((item) => item.blockerFlag);
  const topRisks = items
    .filter((item) => item.riskLevel === "High" || item.riskLevel === "Critical")
    .map((item) => item.checkName);

  if (blockerPresent) {
    return { weightedScore, blockerPresent, gate: "No", topRisks };
  }

  if (weightedScore >= PROGRAM_SELECT_THRESHOLD) {
    return { weightedScore, blockerPresent, gate: "Yes", topRisks };
  }

  if (weightedScore >= PROGRAM_CONDITIONAL_THRESHOLD) {
    return { weightedScore, blockerPresent, gate: "Conditional", topRisks };
  }

  return { weightedScore, blockerPresent, gate: "No", topRisks };
}
