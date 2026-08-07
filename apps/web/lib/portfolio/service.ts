import "server-only";

import { isDatabaseConfigured } from "@/lib/db";
import { getStudySnapshot } from "@/lib/study-service";
import { computeCountryFeasibilityScore } from "@/lib/portfolio/country-scoring";
import {
  getMockInvestigatorsForStudy,
  getMockPortfolioCountryInputs,
  getMockPortfolioCountryInputsForStudy
} from "@/lib/portfolio/mock-data";
import {
  computeCompetitionFromMarts,
  fetchAllCountryFeasibilityMetrics,
  fetchCompetitionIndex,
  fetchCountryFeasibilityMetricsForStudy,
  fetchCountryReferenceByCodes,
  fetchCountrySiteAggregate,
  fetchHistoricalCompanyTrials,
  fetchInvestigatorsForStudy,
  fetchPrevalence,
  fetchStartupTimelineHistory
} from "@/lib/portfolio/queries";
import type { CountryFeasibilityMetric, PortfolioCountryInputs } from "@/lib/portfolio/types";

async function buildInputsForMetric(
  metric: CountryFeasibilityMetric,
  studyTitles: Map<string, string | null>
): Promise<PortfolioCountryInputs | null> {
  const countryRows = await fetchCountryReferenceByCodes([metric.countryCode]);
  const country = countryRows[0];
  if (!country) {
    return null;
  }

  const [prevalence, explicitCompetition, startupHistory, historicalTrials, siteAggregate] = await Promise.all([
    fetchPrevalence(metric.indicationId, metric.countryCode),
    fetchCompetitionIndex(metric.sourceStudyId, metric.countryCode),
    fetchStartupTimelineHistory(metric.countryCode),
    fetchHistoricalCompanyTrials(metric.indicationId, metric.countryCode),
    fetchCountrySiteAggregate(metric.sourceStudyId, metric.countryCode)
  ]);

  const competition =
    explicitCompetition ??
    (await (async () => {
      const derivedCount = await computeCompetitionFromMarts(metric.sourceStudyId, metric.countryCode);
      if (derivedCount === 0) return null;
      return {
        competitionId: `derived-${metric.sourceStudyId}-${metric.countryCode}`,
        sourceStudyId: metric.sourceStudyId,
        countryCode: metric.countryCode,
        activeCompetingTrials: derivedCount,
        sameMechanismTrials: 0,
        sameSiteOverlapEstimate: 0,
        pressureScore: Math.min(100, derivedCount * 12),
        computedFrom: "ingested_marts" as const,
        computedAt: new Date().toISOString(),
        notes: "Derived from ingested ClinicalTrials.gov marts (same country, active status) -- no indication filter available yet."
      };
    })());

  return {
    sourceStudyId: metric.sourceStudyId,
    study: { briefTitle: studyTitles.get(metric.sourceStudyId) ?? null, indicationId: metric.indicationId },
    metric,
    country,
    prevalence,
    competition,
    startupHistory,
    historicalTrials,
    siteAggregate
  };
}

async function getPortfolioInputs(sourceStudyId?: string) {
  if (isDatabaseConfigured()) {
    try {
      const [metrics, studySnapshot] = await Promise.all([
        sourceStudyId ? fetchCountryFeasibilityMetricsForStudy(sourceStudyId) : fetchAllCountryFeasibilityMetrics(),
        getStudySnapshot()
      ]);
      const studyTitles = new Map(studySnapshot.studies.map((study) => [study.sourceStudyId, study.briefTitle]));
      const inputs = await Promise.all(metrics.map((metric) => buildInputsForMetric(metric, studyTitles)));
      const resolved = inputs.filter((input): input is PortfolioCountryInputs => input !== null);
      if (resolved.length > 0) {
        return { inputs: resolved, source: "database" as const };
      }
    } catch (error) {
      console.error("Failed to load portfolio country inputs from database.", error);
    }
  }

  const inputs = sourceStudyId ? getMockPortfolioCountryInputsForStudy(sourceStudyId) : getMockPortfolioCountryInputs();
  return { inputs, source: "mock" as const };
}

export async function getPortfolioCountryFeasibility(sourceStudyId?: string) {
  const { inputs, source } = await getPortfolioInputs(sourceStudyId);
  const breakdowns = inputs
    .map(computeCountryFeasibilityScore)
    .sort((a, b) => b.weightedTotal - a.weightedTotal);
  return { breakdowns, source };
}

export async function getCompetitionHeatmap(sourceStudyId?: string) {
  const { inputs, source } = await getPortfolioInputs(sourceStudyId);
  const rows = inputs
    .filter((input): input is PortfolioCountryInputs & { competition: NonNullable<PortfolioCountryInputs["competition"]> } =>
      input.competition !== null
    )
    .map((input) => ({
      sourceStudyId: input.sourceStudyId,
      studyBriefTitle: input.study.briefTitle,
      countryCode: input.country.countryCode,
      countryName: input.country.countryName,
      competition: input.competition
    }))
    .sort((a, b) => b.competition.pressureScore - a.competition.pressureScore);
  return { rows, source };
}

export async function getInvestigatorRankingForStudy(sourceStudyId: string) {
  if (isDatabaseConfigured()) {
    try {
      const rows = await fetchInvestigatorsForStudy(sourceStudyId);
      if (rows.length > 0) {
        return { investigators: rankInvestigators(rows), source: "database" as const };
      }
    } catch (error) {
      console.error("Failed to load investigator ranking from database.", error);
    }
  }

  return { investigators: rankInvestigators(getMockInvestigatorsForStudy(sourceStudyId)), source: "mock" as const };
}

function rankInvestigators<T extends { investigator: { priorTrialCount: number; sponsorRelationshipCount: number } }>(
  rows: T[]
) {
  return [...rows]
    .map((row) => ({
      ...row,
      experienceScore: Math.min(
        100,
        Math.round(row.investigator.priorTrialCount * 4 + row.investigator.sponsorRelationshipCount * 8)
      )
    }))
    .sort((a, b) => b.experienceScore - a.experienceScore);
}
