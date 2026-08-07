import type {
  CountryScoreBreakdown,
  CountryScoreComponent,
  CountryTier,
  PortfolioCountryInputs
} from "@/lib/portfolio/types";

// Weights match the "Proposed scoring" table in the target product spec:
// patient pool 25, startup speed 20, competition burden 20, internal
// experience 15, external experience 10, regulatory/operational risk 10.
const WEIGHTS = {
  patientPool: 0.25,
  startup: 0.2,
  competition: 0.2,
  internalExperience: 0.15,
  externalExperience: 0.1,
  regulatory: 0.1
};

const NEUTRAL_SCORE = 50;

function round(value: number, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function componentDataSourceConfidence(source: string): CountryScoreComponent["confidence"] {
  if (source === "verified") return "High";
  if (source === "derived") return "Medium";
  return "Low";
}

function scorePatientPool(input: PortfolioCountryInputs): CountryScoreComponent {
  const { prevalence, metric } = input;
  if (!prevalence || prevalence.estimatedReachablePatients == null) {
    return {
      score: NEUTRAL_SCORE,
      weight: WEIGHTS.patientPool,
      confidence: "Low",
      basis: "No prevalence/eligible-patient data on file — neutral placeholder."
    };
  }

  const requiredAnnual = (metric.requiredMonthlyPatients ?? 4) * 12;
  const ratio = requiredAnnual > 0 ? prevalence.estimatedReachablePatients / requiredAnnual : 1;
  return {
    score: round(clamp(ratio * 100)),
    weight: WEIGHTS.patientPool,
    confidence: prevalence.confidenceLevel,
    basis: `${prevalence.estimatedReachablePatients} reachable patients/yr vs. ${round(requiredAnnual)} required.`
  };
}

function scoreStartup(input: PortfolioCountryInputs): CountryScoreComponent {
  const { startupHistory, country } = input;
  if (startupHistory.length > 0) {
    const avgDays =
      startupHistory.reduce(
        (sum, entry) =>
          sum + (entry.submissionToApprovalDays ?? 0) + (entry.contractDays ?? 0) + (entry.sivToFpiDays ?? 0),
        0
      ) / startupHistory.length;
    return {
      score: round(clamp(100 - ((avgDays - 60) * 100) / 300)),
      weight: WEIGHTS.startup,
      confidence: startupHistory.length >= 2 ? "Medium" : "Low",
      basis: `Avg ${round(avgDays, 0)} days submission-to-FPI across ${startupHistory.length} recorded milestone(s).`
    };
  }

  const fallbackDays = (country.typicalSubmissionToApprovalDays ?? 90) * 2;
  return {
    score: round(clamp(100 - ((fallbackDays - 60) * 100) / 300)),
    weight: WEIGHTS.startup,
    confidence: "Low",
    basis: `No study-specific startup history — estimated from country reference (${country.typicalSubmissionToApprovalDays ?? "n/a"} day submission benchmark).`
  };
}

function scoreCompetition(input: PortfolioCountryInputs): CountryScoreComponent {
  const { competition } = input;
  if (!competition) {
    return {
      score: NEUTRAL_SCORE,
      weight: WEIGHTS.competition,
      confidence: "Low",
      basis: "No competition data on file — neutral placeholder."
    };
  }

  const confidence: CountryScoreComponent["confidence"] =
    competition.computedFrom === "ingested_marts" ? "Medium" : competition.computedFrom === "manual" ? "Medium" : "Low";

  return {
    score: round(clamp(100 - competition.pressureScore)),
    weight: WEIGHTS.competition,
    confidence,
    basis: `${competition.activeCompetingTrials} active competing trial(s), pressure score ${competition.pressureScore} (${competition.computedFrom}).`
  };
}

function scoreInternalExperience(input: PortfolioCountryInputs): CountryScoreComponent {
  const { historicalTrials, metric } = input;
  if (historicalTrials.length === 0) {
    return {
      score: NEUTRAL_SCORE,
      weight: WEIGHTS.internalExperience,
      confidence: "Low",
      basis: "No internal historical trials on file for this indication/country — neutral placeholder."
    };
  }

  const avgExecutionRate =
    historicalTrials.reduce((sum, trial) => {
      const screenFail = trial.screenFailRateActual ?? 0.3;
      const dropout = trial.dropoutRateActual ?? 0.15;
      return sum + (1 - screenFail) * (1 - dropout);
    }, 0) / historicalTrials.length;

  return {
    score: round(clamp(avgExecutionRate * 100)),
    weight: WEIGHTS.internalExperience,
    confidence: metric.internalExperienceConfidence,
    basis: `${historicalTrials.length} comparable internal trial(s) informing execution rate.`
  };
}

function scoreExternalExperience(input: PortfolioCountryInputs): CountryScoreComponent {
  const { siteAggregate } = input;
  if (!siteAggregate || siteAggregate.siteCount === 0) {
    return {
      score: NEUTRAL_SCORE,
      weight: WEIGHTS.externalExperience,
      confidence: "Low",
      basis: "No sites on file for this study/country yet — neutral placeholder."
    };
  }

  const priorSponsorShare = siteAggregate.priorSponsorExperienceSiteCount / siteAggregate.siteCount;
  const investigatorExperienceNormalized = clamp(((siteAggregate.avgInvestigatorPriorTrialCount ?? 0) / 15) * 100) / 100;
  const score = priorSponsorShare * 0.6 * 100 + investigatorExperienceNormalized * 0.4 * 100;

  return {
    score: round(clamp(score)),
    weight: WEIGHTS.externalExperience,
    confidence: siteAggregate.siteCount >= 2 ? "Medium" : "Low",
    basis: `${siteAggregate.priorSponsorExperienceSiteCount}/${siteAggregate.siteCount} sites with prior sponsor experience.`
  };
}

function scoreRegulatory(input: PortfolioCountryInputs): CountryScoreComponent {
  const { country } = input;
  return {
    score: round(clamp(country.regulatoryPredictabilityScore ?? NEUTRAL_SCORE)),
    weight: WEIGHTS.regulatory,
    confidence: componentDataSourceConfidence(country.dataSource),
    basis: `Regulatory predictability reference score for ${country.countryName} (${country.dataSource}).`
  };
}

function tierFor(weightedTotal: number): CountryTier {
  if (weightedTotal >= 80) return "Tier 1";
  if (weightedTotal >= 65) return "Tier 2";
  if (weightedTotal >= 50) return "Tier 3";
  return "Tier 4";
}

function recommendationFor(tier: CountryTier): string {
  if (tier === "Tier 1") return "Prioritize for startup";
  if (tier === "Tier 2") return "Include, monitor risk";
  if (tier === "Tier 3") return "Backup or limited site count";
  return "Avoid unless strategic reason";
}

export function computeCountryFeasibilityScore(input: PortfolioCountryInputs): CountryScoreBreakdown {
  const patientPool = scorePatientPool(input);
  const startup = scoreStartup(input);
  const competition = scoreCompetition(input);
  const internalExperience = scoreInternalExperience(input);
  const externalExperience = scoreExternalExperience(input);
  const regulatory = scoreRegulatory(input);

  const components = [patientPool, startup, competition, internalExperience, externalExperience, regulatory];
  const weightedTotal = round(components.reduce((sum, component) => sum + component.score * component.weight, 0));
  const tier = tierFor(weightedTotal);

  const lowest = components.reduce((worst, component) => (component.score < worst.score ? component : worst));

  return {
    sourceStudyId: input.sourceStudyId,
    studyBriefTitle: input.study.briefTitle,
    countryCode: input.country.countryCode,
    countryName: input.country.countryName,
    patientPool,
    startup,
    competition,
    internalExperience,
    externalExperience,
    regulatory,
    weightedTotal,
    tier,
    recommendation: recommendationFor(tier),
    topRisk: lowest.score < 50 ? lowest.basis : null
  };
}
