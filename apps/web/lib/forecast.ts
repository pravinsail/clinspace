import type { StudyOverview, StudySite } from "@/lib/studies";
import type { StudyWorkspaceAssumption } from "@/lib/workspace";

export type ForecastScenarioName = "best" | "base" | "worst";

export type ForecastPoint = {
  month: number;
  label: string;
  projectedEnrollment: number;
  cumulativeEnrollment: number;
};

export type CountryForecast = {
  country: string;
  weight: number;
  monthlyEnrollment: number;
};

export type RecruitmentForecastScenario = {
  scenario: ForecastScenarioName;
  startupDays: number;
  startupMonths: number;
  monthlyEnrollmentTarget: number;
  effectiveMonthlyEnrollment: number;
  screenAdjustedMonthlyEnrollment: number;
  countryStrategy: string[];
  projectedCompletionMonth: number | null;
  projectedCompletionLabel: string;
  projectedTotalEnrollment: number;
  countryMix: CountryForecast[];
  curve: ForecastPoint[];
};

export type RecruitmentForecastSnapshot = {
  sourceStudyId: string;
  enrollmentTarget: number;
  scenarios: RecruitmentForecastScenario[];
};

function round(value: number, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

function decomposedStartupDays(workspace: StudyWorkspaceAssumption) {
  return (
    (workspace.irbDays ?? 0) +
    (workspace.contractDays ?? 0) +
    (workspace.siteActivationDays ?? 0)
  );
}

function scenarioMultiplier(scenario: ForecastScenarioName) {
  if (scenario === "best") {
    return { startup: 0.85, enrollment: 1.15 };
  }
  if (scenario === "worst") {
    return { startup: 1.2, enrollment: 0.8 };
  }
  return { startup: 1, enrollment: 1 };
}

function getCountryWeights(sites: StudySite[]) {
  const counts = new Map<string, number>();

  for (const site of sites) {
    const key = site.countryCode ?? site.countryName ?? "UNK";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0) || 1;

  return Array.from(counts.entries()).map(([country, count]) => ({
    country,
    weight: round(count / total, 4)
  }));
}

function getScenarioCountryWeights(
  sites: StudySite[],
  workspace: StudyWorkspaceAssumption
) {
  if (workspace.targetCountries.length > 0) {
    const targetCountries = workspace.targetCountries;
    const perCountryWeight = round(1 / targetCountries.length, 4);
    return targetCountries.map((country) => ({
      country,
      weight: perCountryWeight
    }));
  }

  return getCountryWeights(sites);
}

function buildCurve(
  enrollmentTarget: number,
  monthlyEnrollmentTarget: number,
  startupMonths: number
) {
  const points: ForecastPoint[] = [];
  let cumulative = 0;
  let month = 1;

  while (cumulative < enrollmentTarget && month <= 36) {
    const projectedEnrollment = month > startupMonths ? monthlyEnrollmentTarget : 0;
    cumulative = Math.min(enrollmentTarget, cumulative + projectedEnrollment);

    points.push({
      month,
      label: `M${month}`,
      projectedEnrollment: round(projectedEnrollment),
      cumulativeEnrollment: round(cumulative)
    });

    month += 1;
  }

  return points;
}

function completionMonth(curve: ForecastPoint[], enrollmentTarget: number) {
  return curve.find((point) => point.cumulativeEnrollment >= enrollmentTarget)?.month ?? null;
}

export function buildRecruitmentForecast(
  study: StudyOverview,
  sites: StudySite[],
  workspace: StudyWorkspaceAssumption
): RecruitmentForecastSnapshot {
  const enrollmentTarget = study.enrollmentTarget ?? 0;
  const baseStartup = decomposedStartupDays(workspace);
  const baseMonthlyTarget = workspace.monthlyEnrollmentTarget ?? 0;
  const countryWeights = getScenarioCountryWeights(sites, workspace);
  const plannedSites =
    workspace.plannedSiteCount ?? workspace.targetActiveSites ?? sites.length ?? 1;
  const expectedSiteProductivity = plannedSites > 0 ? baseMonthlyTarget / plannedSites : baseMonthlyTarget;
  const effectiveRate =
    (1 - (workspace.screenFailRate ?? 0)) * (1 - (workspace.dropoutRate ?? 0));

  const scenarios: ForecastScenarioName[] = ["best", "base", "worst"];

  return {
    sourceStudyId: study.sourceStudyId,
    enrollmentTarget,
    scenarios: scenarios.map((scenario) => {
      const multiplier = scenarioMultiplier(scenario);
      const startupDays = Math.round(baseStartup * multiplier.startup);
      const startupMonths = Math.ceil(startupDays / 30);
      const monthlyEnrollmentTarget = round(baseMonthlyTarget * multiplier.enrollment);
      const screenAdjustedMonthlyEnrollment = round(monthlyEnrollmentTarget * (1 - (workspace.screenFailRate ?? 0)));
      const effectiveMonthlyEnrollment = round(monthlyEnrollmentTarget * effectiveRate);
      const curve = buildCurve(enrollmentTarget, effectiveMonthlyEnrollment, startupMonths);
      const projectedCompletionMonth = completionMonth(curve, enrollmentTarget);

      return {
        scenario,
        startupDays,
        startupMonths,
        monthlyEnrollmentTarget,
        effectiveMonthlyEnrollment,
        screenAdjustedMonthlyEnrollment,
        countryStrategy: countryWeights.map((item) => item.country),
        projectedCompletionMonth,
        projectedCompletionLabel: projectedCompletionMonth ? `M${projectedCompletionMonth}` : "Not reached",
        projectedTotalEnrollment: curve.at(-1)?.cumulativeEnrollment ?? 0,
        countryMix: countryWeights.map((item) => ({
          country: item.country,
          weight: item.weight,
          monthlyEnrollment: round(expectedSiteProductivity * plannedSites * multiplier.enrollment * effectiveRate * item.weight)
        })),
        curve
      };
    })
  };
}
