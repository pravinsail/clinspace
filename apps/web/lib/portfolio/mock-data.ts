import type {
  CompetitionIndexEntry,
  CountryReference,
  IndicationMaster,
  InvestigatorProfile,
  PortfolioCountryInputs
} from "@/lib/portfolio/types";

const COUNTRY_REFERENCE: Record<string, CountryReference> = {
  US: {
    countryCode: "US",
    countryName: "United States",
    region: "North America",
    regulatoryPredictabilityScore: 72,
    typicalSubmissionToApprovalDays: 60,
    dataSource: "assumed_reference",
    notes: null
  },
  DE: {
    countryCode: "DE",
    countryName: "Germany",
    region: "EU5",
    regulatoryPredictabilityScore: 80,
    typicalSubmissionToApprovalDays: 55,
    dataSource: "assumed_reference",
    notes: null
  },
  ES: {
    countryCode: "ES",
    countryName: "Spain",
    region: "EU5",
    regulatoryPredictabilityScore: 74,
    typicalSubmissionToApprovalDays: 65,
    dataSource: "assumed_reference",
    notes: null
  },
  GB: {
    countryCode: "GB",
    countryName: "United Kingdom",
    region: "Western Europe",
    regulatoryPredictabilityScore: 78,
    typicalSubmissionToApprovalDays: 58,
    dataSource: "assumed_reference",
    notes: null
  },
  NL: {
    countryCode: "NL",
    countryName: "Netherlands",
    region: "Western Europe",
    regulatoryPredictabilityScore: 82,
    typicalSubmissionToApprovalDays: 50,
    dataSource: "assumed_reference",
    notes: null
  },
  SE: {
    countryCode: "SE",
    countryName: "Sweden",
    region: "Nordics",
    regulatoryPredictabilityScore: 84,
    typicalSubmissionToApprovalDays: 48,
    dataSource: "assumed_reference",
    notes: null
  }
};

const INDICATIONS: Record<string, IndicationMaster> = {
  "ind-gbm-idh-wt": {
    indicationId: "ind-gbm-idh-wt",
    indicationLabel: "Recurrent glioblastoma, IDH-wildtype",
    therapeuticArea: "Oncology",
    meddraCode: null,
    meshCode: "D005909",
    synonyms: ["glioblastoma multiforme", "GBM"]
  },
  "ind-nsclc-egfr": {
    indicationId: "ind-nsclc-egfr",
    indicationLabel: "EGFR-mutant NSCLC (3rd line)",
    therapeuticArea: "Oncology",
    meddraCode: null,
    meshCode: "D002289",
    synonyms: ["non-small cell lung cancer", "EGFR+ NSCLC"]
  },
  "ind-ra": {
    indicationId: "ind-ra",
    indicationLabel: "Rheumatoid arthritis",
    therapeuticArea: "Immunology",
    meddraCode: null,
    meshCode: "D001172",
    synonyms: ["RA"]
  }
};

function makeCompetition(
  sourceStudyId: string,
  countryCode: string,
  activeCompetingTrials: number,
  sameMechanismTrials: number,
  pressureScore: number
): CompetitionIndexEntry {
  return {
    competitionId: `${sourceStudyId}-${countryCode}-comp`,
    sourceStudyId,
    countryCode,
    activeCompetingTrials,
    sameMechanismTrials,
    sameSiteOverlapEstimate: Math.max(0, sameMechanismTrials - 1),
    pressureScore,
    computedFrom: "assumed",
    computedAt: new Date("2026-04-15").toISOString(),
    notes: null
  };
}

const PORTFOLIO_INPUTS: PortfolioCountryInputs[] = [
  // SENTINEL-101 -- recurrent GBM, IDH-wildtype. Extremely small eligible pool per the
  // program feasibility notes -- deliberately scores lower on patient pool everywhere.
  {
    sourceStudyId: "NCT00000001",
    study: { briefTitle: "SENTINEL-101: CTF-7892 in Recurrent Glioblastoma (IDH-Wildtype)", indicationId: "ind-gbm-idh-wt" },
    metric: {
      metricId: "mock-sentinel-us",
      sourceStudyId: "NCT00000001",
      countryCode: "US",
      indicationId: "ind-gbm-idh-wt",
      requiredMonthlyPatients: 3.3,
      internalExperienceConfidence: "Low",
      notes: null
    },
    country: COUNTRY_REFERENCE.US,
    prevalence: {
      prevalenceId: "mock-prev-gbm-us",
      indicationId: "ind-gbm-idh-wt",
      countryCode: "US",
      incidencePer100k: 3.2,
      annualDiagnosedCases: 13000,
      estimatedEligiblePatients: 1600,
      estimatedReachablePatients: 70,
      confidenceLevel: "Low",
      dataSource: "assumed_reference",
      notes: "Very small eligible pool -- 2nd/3rd line recurrent, FGFR3-altered subset only."
    },
    competition: makeCompetition("NCT00000001", "US", 5, 3, 65),
    startupHistory: [{ timelineId: "mock-1", countryCode: "US", siteId: null, submissionToApprovalDays: 40, contractDays: 35, sivToFpiDays: 20, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [],
    siteAggregate: { countryCode: "US", siteCount: 2, priorSponsorExperienceSiteCount: 1, avgInvestigatorPriorTrialCount: 8 }
  },
  {
    sourceStudyId: "NCT00000001",
    study: { briefTitle: "SENTINEL-101: CTF-7892 in Recurrent Glioblastoma (IDH-Wildtype)", indicationId: "ind-gbm-idh-wt" },
    metric: {
      metricId: "mock-sentinel-de",
      sourceStudyId: "NCT00000001",
      countryCode: "DE",
      indicationId: "ind-gbm-idh-wt",
      requiredMonthlyPatients: 3.3,
      internalExperienceConfidence: "Low",
      notes: null
    },
    country: COUNTRY_REFERENCE.DE,
    prevalence: {
      prevalenceId: "mock-prev-gbm-de",
      indicationId: "ind-gbm-idh-wt",
      countryCode: "DE",
      incidencePer100k: 2.8,
      annualDiagnosedCases: 4100,
      estimatedEligiblePatients: 480,
      estimatedReachablePatients: 25,
      confidenceLevel: "Low",
      dataSource: "assumed_reference",
      notes: "Single-site pool (UKE Hamburg); low enrollment observed to date."
    },
    competition: makeCompetition("NCT00000001", "DE", 1, 0, 20),
    startupHistory: [],
    historicalTrials: [],
    siteAggregate: { countryCode: "DE", siteCount: 1, priorSponsorExperienceSiteCount: 0, avgInvestigatorPriorTrialCount: 2 }
  },

  // AURORA-201 -- 3rd-line EGFR-mutant NSCLC. Mirrors the live-seeded demo study
  // (NCT00000002, sites S001-S004 in US/ES/DE) so mock and live numbers rhyme.
  {
    sourceStudyId: "NCT00000002",
    study: { briefTitle: "AURORA-201: CTF-2241 in 3rd-Line EGFR-Mutant NSCLC", indicationId: "ind-nsclc-egfr" },
    metric: {
      metricId: "mock-aurora-us",
      sourceStudyId: "NCT00000002",
      countryCode: "US",
      indicationId: "ind-nsclc-egfr",
      requiredMonthlyPatients: 4,
      internalExperienceConfidence: "Medium",
      notes: null
    },
    country: COUNTRY_REFERENCE.US,
    prevalence: {
      prevalenceId: "mock-prev-nsclc-us",
      indicationId: "ind-nsclc-egfr",
      countryCode: "US",
      incidencePer100k: 5.4,
      annualDiagnosedCases: 18000,
      estimatedEligiblePatients: 2200,
      estimatedReachablePatients: 900,
      confidenceLevel: "Medium",
      dataSource: "assumed_reference",
      notes: null
    },
    competition: makeCompetition("NCT00000002", "US", 6, 2, 70),
    startupHistory: [{ timelineId: "mock-2", countryCode: "US", siteId: "S001", submissionToApprovalDays: 45, contractDays: 35, sivToFpiDays: 20, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [
      {
        historicalTrialId: "mock-hist-nsclc-us",
        indicationId: "ind-nsclc-egfr",
        countryCode: "US",
        referenceProtocolNumber: "CTF-ONC-150",
        enrollmentRateActualPerSiteMonth: 1.6,
        screenFailRateActual: 0.24,
        dropoutRateActual: 0.09,
        siteActivationDaysActual: 78,
        outcomeSummary: "Prior oncology study in same indication met enrollment target 3 weeks early.",
        dataSource: "assumed_reference"
      }
    ],
    siteAggregate: { countryCode: "US", siteCount: 2, priorSponsorExperienceSiteCount: 1, avgInvestigatorPriorTrialCount: 8 }
  },
  {
    sourceStudyId: "NCT00000002",
    study: { briefTitle: "AURORA-201: CTF-2241 in 3rd-Line EGFR-Mutant NSCLC", indicationId: "ind-nsclc-egfr" },
    metric: {
      metricId: "mock-aurora-es",
      sourceStudyId: "NCT00000002",
      countryCode: "ES",
      indicationId: "ind-nsclc-egfr",
      requiredMonthlyPatients: 4,
      internalExperienceConfidence: "Medium",
      notes: null
    },
    country: COUNTRY_REFERENCE.ES,
    prevalence: {
      prevalenceId: "mock-prev-nsclc-es",
      indicationId: "ind-nsclc-egfr",
      countryCode: "ES",
      incidencePer100k: 4.1,
      annualDiagnosedCases: 3200,
      estimatedEligiblePatients: 420,
      estimatedReachablePatients: 190,
      confidenceLevel: "Medium",
      dataSource: "assumed_reference",
      notes: null
    },
    competition: makeCompetition("NCT00000002", "ES", 2, 1, 35),
    startupHistory: [{ timelineId: "mock-3", countryCode: "ES", siteId: "S002", submissionToApprovalDays: 60, contractDays: 40, sivToFpiDays: 25, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [],
    siteAggregate: { countryCode: "ES", siteCount: 1, priorSponsorExperienceSiteCount: 1, avgInvestigatorPriorTrialCount: 9 }
  },
  {
    sourceStudyId: "NCT00000002",
    study: { briefTitle: "AURORA-201: CTF-2241 in 3rd-Line EGFR-Mutant NSCLC", indicationId: "ind-nsclc-egfr" },
    metric: {
      metricId: "mock-aurora-de",
      sourceStudyId: "NCT00000002",
      countryCode: "DE",
      indicationId: "ind-nsclc-egfr",
      requiredMonthlyPatients: 4,
      internalExperienceConfidence: "Low",
      notes: null
    },
    country: COUNTRY_REFERENCE.DE,
    prevalence: {
      prevalenceId: "mock-prev-nsclc-de",
      indicationId: "ind-nsclc-egfr",
      countryCode: "DE",
      incidencePer100k: 3.8,
      annualDiagnosedCases: 4100,
      estimatedEligiblePatients: 480,
      estimatedReachablePatients: 150,
      confidenceLevel: "Low",
      dataSource: "assumed_reference",
      notes: null
    },
    competition: makeCompetition("NCT00000002", "DE", 3, 1, 45),
    startupHistory: [{ timelineId: "mock-4", countryCode: "DE", siteId: "S003", submissionToApprovalDays: 50, contractDays: 35, sivToFpiDays: 20, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [],
    siteAggregate: { countryCode: "DE", siteCount: 1, priorSponsorExperienceSiteCount: 0, avgInvestigatorPriorTrialCount: 4 }
  },

  // HARMONY-301 -- rheumatoid arthritis. Deep, well-established patient registries at
  // all 4 sites (per program feasibility notes), so this study should rank strongly.
  {
    sourceStudyId: "NCT00000003",
    study: { briefTitle: "HARMONY-301: Long-Term Biologic in Moderate-to-Severe RA", indicationId: "ind-ra" },
    metric: {
      metricId: "mock-harmony-us",
      sourceStudyId: "NCT00000003",
      countryCode: "US",
      indicationId: "ind-ra",
      requiredMonthlyPatients: 5,
      internalExperienceConfidence: "High",
      notes: null
    },
    country: COUNTRY_REFERENCE.US,
    prevalence: {
      prevalenceId: "mock-prev-ra-us",
      indicationId: "ind-ra",
      countryCode: "US",
      incidencePer100k: null,
      annualDiagnosedCases: null,
      estimatedEligiblePatients: 3200,
      estimatedReachablePatients: 576,
      confidenceLevel: "High",
      dataSource: "assumed_reference",
      notes: "MGH rheumatology follows >3,200 active RA patients; ~18% meet eligibility."
    },
    competition: makeCompetition("NCT00000003", "US", 2, 2, 40),
    startupHistory: [{ timelineId: "mock-5", countryCode: "US", siteId: null, submissionToApprovalDays: 35, contractDays: 30, sivToFpiDays: 15, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [
      {
        historicalTrialId: "mock-hist-ra-us",
        indicationId: "ind-ra",
        countryCode: "US",
        referenceProtocolNumber: "CTF-IMM-090",
        enrollmentRateActualPerSiteMonth: 2.4,
        screenFailRateActual: 0.15,
        dropoutRateActual: 0.06,
        siteActivationDaysActual: 65,
        outcomeSummary: "Prior RA study over-enrolled at MGH.",
        dataSource: "assumed_reference"
      }
    ],
    siteAggregate: { countryCode: "US", siteCount: 1, priorSponsorExperienceSiteCount: 1, avgInvestigatorPriorTrialCount: 11 }
  },
  {
    sourceStudyId: "NCT00000003",
    study: { briefTitle: "HARMONY-301: Long-Term Biologic in Moderate-to-Severe RA", indicationId: "ind-ra" },
    metric: {
      metricId: "mock-harmony-nl",
      sourceStudyId: "NCT00000003",
      countryCode: "NL",
      indicationId: "ind-ra",
      requiredMonthlyPatients: 5,
      internalExperienceConfidence: "High",
      notes: null
    },
    country: COUNTRY_REFERENCE.NL,
    prevalence: {
      prevalenceId: "mock-prev-ra-nl",
      indicationId: "ind-ra",
      countryCode: "NL",
      incidencePer100k: null,
      annualDiagnosedCases: null,
      estimatedEligiblePatients: 2800,
      estimatedReachablePatients: 504,
      confidenceLevel: "High",
      dataSource: "assumed_reference",
      notes: "UMCU is the national reference centre for RA in the Netherlands."
    },
    competition: makeCompetition("NCT00000003", "NL", 1, 1, 30),
    startupHistory: [{ timelineId: "mock-6", countryCode: "NL", siteId: null, submissionToApprovalDays: 30, contractDays: 25, sivToFpiDays: 15, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [],
    siteAggregate: { countryCode: "NL", siteCount: 1, priorSponsorExperienceSiteCount: 1, avgInvestigatorPriorTrialCount: 7 }
  },
  {
    sourceStudyId: "NCT00000003",
    study: { briefTitle: "HARMONY-301: Long-Term Biologic in Moderate-to-Severe RA", indicationId: "ind-ra" },
    metric: {
      metricId: "mock-harmony-gb",
      sourceStudyId: "NCT00000003",
      countryCode: "GB",
      indicationId: "ind-ra",
      requiredMonthlyPatients: 5,
      internalExperienceConfidence: "Medium",
      notes: null
    },
    country: COUNTRY_REFERENCE.GB,
    prevalence: {
      prevalenceId: "mock-prev-ra-gb",
      indicationId: "ind-ra",
      countryCode: "GB",
      incidencePer100k: null,
      annualDiagnosedCases: null,
      estimatedEligiblePatients: 2500,
      estimatedReachablePatients: 450,
      confidenceLevel: "Medium",
      dataSource: "assumed_reference",
      notes: "Leeds Chapel Allerton: ~2,500 RA patients in active care."
    },
    competition: makeCompetition("NCT00000003", "GB", 0, 0, 10),
    startupHistory: [],
    historicalTrials: [],
    siteAggregate: { countryCode: "GB", siteCount: 1, priorSponsorExperienceSiteCount: 0, avgInvestigatorPriorTrialCount: 5 }
  },
  {
    sourceStudyId: "NCT00000003",
    study: { briefTitle: "HARMONY-301: Long-Term Biologic in Moderate-to-Severe RA", indicationId: "ind-ra" },
    metric: {
      metricId: "mock-harmony-se",
      sourceStudyId: "NCT00000003",
      countryCode: "SE",
      indicationId: "ind-ra",
      requiredMonthlyPatients: 5,
      internalExperienceConfidence: "Medium",
      notes: null
    },
    country: COUNTRY_REFERENCE.SE,
    prevalence: {
      prevalenceId: "mock-prev-ra-se",
      indicationId: "ind-ra",
      countryCode: "SE",
      incidencePer100k: null,
      annualDiagnosedCases: null,
      estimatedEligiblePatients: 1800,
      estimatedReachablePatients: 324,
      confidenceLevel: "Medium",
      dataSource: "assumed_reference",
      notes: "Karolinska: ~1,800 RA patients."
    },
    competition: makeCompetition("NCT00000003", "SE", 1, 1, 35),
    startupHistory: [{ timelineId: "mock-7", countryCode: "SE", siteId: null, submissionToApprovalDays: 28, contractDays: 20, sivToFpiDays: 10, milestoneDate: null, dataSource: "assumed_reference" }],
    historicalTrials: [],
    siteAggregate: { countryCode: "SE", siteCount: 1, priorSponsorExperienceSiteCount: 0, avgInvestigatorPriorTrialCount: 3 }
  }
];

const MOCK_INVESTIGATORS: InvestigatorProfile[] = [
  { investigatorId: "inv-morgan-lee", fullName: "Dr. Morgan Lee", specialty: "Oncology", countryCode: "US", priorTrialCount: 14, priorIndicationIds: ["ind-nsclc-egfr"], sponsorRelationshipCount: 3, dataSource: "assumed_reference", notes: null },
  { investigatorId: "inv-elena-rubio", fullName: "Dr. Elena Rubio", specialty: "Oncology", countryCode: "ES", priorTrialCount: 9, priorIndicationIds: ["ind-nsclc-egfr"], sponsorRelationshipCount: 2, dataSource: "assumed_reference", notes: null },
  { investigatorId: "inv-jonas-klein", fullName: "Dr. Jonas Klein", specialty: "Oncology", countryCode: "DE", priorTrialCount: 4, priorIndicationIds: ["ind-nsclc-egfr"], sponsorRelationshipCount: 0, dataSource: "assumed_reference", notes: null },
  { investigatorId: "inv-sara-patel", fullName: "Dr. Sara Patel", specialty: "Oncology", countryCode: "US", priorTrialCount: 2, priorIndicationIds: ["ind-nsclc-egfr"], sponsorRelationshipCount: 0, dataSource: "assumed_reference", notes: null }
];

const MOCK_INVESTIGATOR_SITE_LINKS: Record<string, Array<{ investigatorId: string; siteId: string; facilityName: string; country: string }>> = {
  NCT00000002: [
    { investigatorId: "inv-morgan-lee", siteId: "S001", facilityName: "Boston Thoracic Research Center", country: "US" },
    { investigatorId: "inv-elena-rubio", siteId: "S002", facilityName: "Madrid Precision Oncology Unit", country: "ES" },
    { investigatorId: "inv-jonas-klein", siteId: "S003", facilityName: "Berlin Lung Institute", country: "DE" },
    { investigatorId: "inv-sara-patel", siteId: "S004", facilityName: "Phoenix Community Cancer Clinic", country: "US" }
  ]
};

export function getMockPortfolioCountryInputs(): PortfolioCountryInputs[] {
  return PORTFOLIO_INPUTS;
}

export function getMockPortfolioCountryInputsForStudy(sourceStudyId: string): PortfolioCountryInputs[] {
  return PORTFOLIO_INPUTS.filter((entry) => entry.sourceStudyId === sourceStudyId);
}

export function getMockIndications(): IndicationMaster[] {
  return Object.values(INDICATIONS);
}

export function getMockInvestigatorsForStudy(sourceStudyId: string) {
  const links = MOCK_INVESTIGATOR_SITE_LINKS[sourceStudyId] ?? [];
  return links.map((link) => ({
    investigator: MOCK_INVESTIGATORS.find((investigator) => investigator.investigatorId === link.investigatorId)!,
    siteId: link.siteId,
    facilityName: link.facilityName,
    country: link.country
  }));
}
