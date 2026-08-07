export const countryTiers = ["Tier 1", "Tier 2", "Tier 3", "Tier 4"] as const;
export type CountryTier = (typeof countryTiers)[number];

export const dataSources = ["assumed_reference", "derived", "verified"] as const;
export type DataSource = (typeof dataSources)[number];

export type CountryReference = {
  countryCode: string;
  countryName: string;
  region: string | null;
  regulatoryPredictabilityScore: number | null;
  typicalSubmissionToApprovalDays: number | null;
  dataSource: DataSource;
  notes: string | null;
};

export type IndicationMaster = {
  indicationId: string;
  indicationLabel: string;
  therapeuticArea: string | null;
  meddraCode: string | null;
  meshCode: string | null;
  synonyms: string[];
};

export type InvestigatorProfile = {
  investigatorId: string;
  fullName: string;
  specialty: string | null;
  countryCode: string | null;
  priorTrialCount: number;
  priorIndicationIds: string[];
  sponsorRelationshipCount: number;
  dataSource: DataSource;
  notes: string | null;
};

export type PrevalenceModelEntry = {
  prevalenceId: string;
  indicationId: string;
  countryCode: string;
  incidencePer100k: number | null;
  annualDiagnosedCases: number | null;
  estimatedEligiblePatients: number | null;
  estimatedReachablePatients: number | null;
  confidenceLevel: "High" | "Medium" | "Low";
  dataSource: DataSource;
  notes: string | null;
};

export type CompetitionIndexEntry = {
  competitionId: string;
  sourceStudyId: string;
  countryCode: string;
  activeCompetingTrials: number;
  sameMechanismTrials: number;
  sameSiteOverlapEstimate: number;
  pressureScore: number;
  computedFrom: "ingested_marts" | "manual" | "assumed";
  computedAt: string;
  notes: string | null;
};

export type HistoricalCompanyTrial = {
  historicalTrialId: string;
  indicationId: string | null;
  countryCode: string | null;
  referenceProtocolNumber: string | null;
  enrollmentRateActualPerSiteMonth: number | null;
  screenFailRateActual: number | null;
  dropoutRateActual: number | null;
  siteActivationDaysActual: number | null;
  outcomeSummary: string | null;
  dataSource: DataSource;
};

export type StartupTimelineHistoryEntry = {
  timelineId: string;
  countryCode: string;
  siteId: string | null;
  submissionToApprovalDays: number | null;
  contractDays: number | null;
  sivToFpiDays: number | null;
  milestoneDate: string | null;
  dataSource: DataSource;
};

export type CountryFeasibilityMetric = {
  metricId: string;
  sourceStudyId: string;
  countryCode: string;
  indicationId: string | null;
  requiredMonthlyPatients: number | null;
  internalExperienceConfidence: "High" | "Medium" | "Low";
  notes: string | null;
};

export type FeasibilityScorecardEntry = {
  scorecardId: string;
  scopeType: "country" | "site" | "program";
  sourceStudyId: string;
  countryCode: string | null;
  patientPoolScore: number | null;
  startupScore: number | null;
  competitionScore: number | null;
  internalExperienceScore: number | null;
  externalExperienceScore: number | null;
  regulatoryScore: number | null;
  weightedTotal: number;
  tier: CountryTier;
  topRisk: string | null;
  recommendation: string | null;
  rationale: string | null;
  publishedBy: string | null;
  publishedAt: string;
};

export type EvidenceLink = {
  evidenceLinkId: string;
  linkedScopeType: string;
  linkedScopeId: string;
  sourceName: string;
  sourceUrl: string | null;
  evidenceGrade: "Public verified" | "Assumed/reference" | "Internal derived" | "Manual estimate";
  capturedAt: string;
  notes: string | null;
};

export type CountrySiteAggregate = {
  countryCode: string;
  siteCount: number;
  priorSponsorExperienceSiteCount: number;
  avgInvestigatorPriorTrialCount: number | null;
};

export type CountryScoreComponent = {
  score: number;
  weight: number;
  confidence: "High" | "Medium" | "Low";
  basis: string;
};

export type CountryScoreBreakdown = {
  sourceStudyId: string;
  studyBriefTitle: string | null;
  countryCode: string;
  countryName: string;
  patientPool: CountryScoreComponent;
  startup: CountryScoreComponent;
  competition: CountryScoreComponent;
  internalExperience: CountryScoreComponent;
  externalExperience: CountryScoreComponent;
  regulatory: CountryScoreComponent;
  weightedTotal: number;
  tier: CountryTier;
  recommendation: string;
  topRisk: string | null;
};

export type PortfolioCountryInputs = {
  sourceStudyId: string;
  study: { briefTitle: string | null; indicationId: string | null };
  metric: CountryFeasibilityMetric;
  country: CountryReference;
  prevalence: PrevalenceModelEntry | null;
  competition: CompetitionIndexEntry | null;
  startupHistory: StartupTimelineHistoryEntry[];
  historicalTrials: HistoricalCompanyTrial[];
  siteAggregate: CountrySiteAggregate | null;
};
