export const assessmentScopes = [
  "Program",
  "Protocol",
  "Site",
  "Program + Protocol + Site"
] as const;

export const assessmentStatuses = [
  "Draft",
  "In Review",
  "Blocked",
  "Ready for Decision",
  "Approved",
  "Rejected",
  "Handed Off",
  "Archived"
] as const;

export const documentStatuses = [
  "Missing",
  "Draft available",
  "Final available",
  "Approved",
  "Not applicable"
] as const;

export const confidenceLevels = ["High", "Medium", "Low"] as const;
export const riskLevels = ["Low", "Medium", "High", "Critical"] as const;
export const mitigationStatuses = [
  "Open",
  "Mitigation Proposed",
  "In Progress",
  "Resolved",
  "Accepted Risk",
  "Closed"
] as const;
export const governanceStatuses = ["Pending", "Approved", "Rejected", "Conditional", "Deferred"] as const;
export const handoffStatuses = [
  "Not ready",
  "Ready for handoff",
  "Sent",
  "Accepted",
  "Closed / not applicable"
] as const;

export type AssessmentScope = (typeof assessmentScopes)[number];
export type AssessmentStatus = (typeof assessmentStatuses)[number];
export type DocumentStatus = (typeof documentStatuses)[number];
export type ConfidenceLevel = (typeof confidenceLevels)[number];
export type RiskLevel = (typeof riskLevels)[number];
export type MitigationStatus = (typeof mitigationStatuses)[number];
export type GovernanceStatus = (typeof governanceStatuses)[number];
export type HandoffStatus = (typeof handoffStatuses)[number];

export type GateDecision = "Yes" | "No" | "Conditional";
export type Recommendation =
  | "Select"
  | "Consider with mitigation"
  | "Further review"
  | "Do not select"
  | "Deferred - docs incomplete";

export type FeasibilityAssessment = {
  assessmentId: string;
  sourceStudyId: string;
  protocolNumber: string;
  protocolVersion: string | null;
  assessmentName: string;
  assessmentScope: AssessmentScope;
  assessmentStatus: AssessmentStatus;
  requestedBy: string;
  assessmentOwner: string;
  targetDecisionDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DocumentRequirement = {
  documentRequirementId: string;
  documentName: string;
  description: string | null;
  defaultProtocolRequired: boolean;
  defaultFinalSelectionRequired: boolean;
};

export type AssessmentDocument = {
  assessmentDocumentId: string;
  assessmentId: string;
  documentRequirementId: string;
  documentName: string;
  protocolRequired: boolean;
  finalSelectionRequired: boolean;
  status: DocumentStatus;
  owner: string | null;
  evidenceLink: string | null;
  versionDate: string | null;
  notes: string | null;
  available: boolean;
  gateImpact: "Protocol feasibility" | "Final site selection" | "Reference only";
};

export type ProgramFeasibilityItem = {
  programFeasibilityItemId: string;
  assessmentId: string;
  checkName: string;
  weight: number;
  score: number;
  confidenceLevel: ConfidenceLevel;
  evidenceRequired: string | null;
  evidenceStatus: string;
  findingSummary: string | null;
  riskLevel: RiskLevel;
  blockerFlag: boolean;
  mitigationAction: string | null;
  owner: string | null;
};

export type SiteMaster = {
  siteId: string;
  sourceStudyId: string;
  facilityName: string;
  country: string;
  city: string | null;
  siteType: string | null;
  piName: string | null;
  piSpecialty: string | null;
  preferredSiteFlag: boolean;
  priorSponsorExperience: boolean;
  diversityReach: string | null;
  contactStatus: string | null;
};

export type SiteCapabilityAssessment = {
  capabilityAssessmentId: string;
  assessmentId: string;
  siteId: string;
  crcSupport: string | null;
  crcFte: number | null;
  piAvailability: string | null;
  pharmacyAvailable: boolean | null;
  storageCapability: string | null;
  centrifugeAvailable: boolean | null;
  sampleProcessingAvailable: boolean | null;
  imagingAvailable: string | null;
  centralLabShippingAvailable: boolean | null;
  edcExperience: string | null;
  esourceReadiness: string | null;
  remoteMonitoringReadiness: string | null;
};

export type SitePerformanceProfile = {
  performanceProfileId: string;
  assessmentId: string;
  siteId: string;
  startupDays: number | null;
  performanceScore: number | null;
  startupReadinessScore: number | null;
  qualityScore: number | null;
  enrollmentScore: number | null;
  notes: string | null;
};

export type ProtocolSiteAssessment = {
  protocolSiteAssessmentId: string;
  assessmentId: string;
  siteId: string;
  estimatedTotalPatients: number | null;
  estimatedEligiblePatients: number | null;
  expectedScreeningsPerMonth: number | null;
  expectedRandomizationsPerMonth: number | null;
  expectedScreenFailureRate: number | null;
  expectedDropoutRate: number | null;
  competingTrialsCount: number | null;
  referralNetworkStrength: string | null;
  recruitmentPlanQuality: string | null;
  siteInterestLevel: string | null;
  patientEstimateConfidence: ConfidenceLevel | null;
  procedureFit: string | null;
  labFit: string | null;
  pharmacyFit: string | null;
  imagingFit: string | null;
};

export type FeasibilityEvidence = {
  evidenceId: string;
  assessmentId: string;
  entityType: string;
  entityId: string;
  evidenceType: string;
  evidenceSource: string;
  evidenceLink: string | null;
  evidenceOwner: string | null;
  evidenceVersionDate: string | null;
  confidenceLevel: ConfidenceLevel;
  supportsCheck: string | null;
  status: string;
};

export type FeasibilityBlocker = {
  blockerId: string;
  assessmentId: string;
  entityType: string;
  entityId: string;
  blockerType: string;
  severity: RiskLevel;
  blockerReason: string;
  mitigationAction: string | null;
  mitigationOwner: string | null;
  mitigationDueDate: string | null;
  mitigationStatus: MitigationStatus;
  reassessmentRequired: boolean;
  closedAt: string | null;
};

export type GovernanceDecision = {
  decisionId: string;
  assessmentId: string;
  decisionFor: string;
  decisionType: string;
  decisionStatus: GovernanceStatus;
  approvedBy: string | null;
  decisionDate: string | null;
  decisionRationale: string | null;
  conditions: string | null;
};

export type HandoffPackage = {
  handoffId: string;
  assessmentId: string;
  handoffTargetSystem: string;
  handoffPackageType: string;
  handoffOwner: string | null;
  handoffStatus: HandoffStatus;
  handoffDate: string | null;
  ctmsUpdateStatus: string | null;
  etmfUpdateStatus: string | null;
  startupTrackerStatus: string | null;
  notes: string | null;
};

export type DocumentGateStatus = {
  protocolGate: boolean;
  finalSelectionGate: boolean;
  protocolMissing: string[];
  finalSelectionMissing: string[];
};

export type ProgramGateStatus = {
  weightedScore: number;
  blockerPresent: boolean;
  gate: GateDecision;
  topRisks: string[];
};

export type SiteRecommendation = {
  siteId: string;
  facilityName: string;
  country: string;
  weightedScore: number;
  patientAccessScore: number;
  protocolFitScore: number;
  performanceScore: number;
  startupReadinessScore: number;
  capacityScore: number;
  strategicScore: number;
  recommendation: Recommendation;
  hardBlocker: boolean;
  hardBlockerReasons: string[];
};

export type BlockerSummary = {
  openCount: number;
  criticalCount: number;
  topBlockers: FeasibilityBlocker[];
};

export type AssessmentReadinessSnapshot = {
  assessment: FeasibilityAssessment;
  documentGate: DocumentGateStatus;
  programGate: ProgramGateStatus;
  blockerSummary: BlockerSummary;
  siteRecommendations: SiteRecommendation[];
  readinessStatus: AssessmentStatus | "Ready for Decision";
  nextAction: string;
};

export type FeasibilityWorkspaceSnapshot = {
  assessment: FeasibilityAssessment;
  documents: AssessmentDocument[];
  programItems: ProgramFeasibilityItem[];
  sites: Array<{
    site: SiteMaster;
    capability: SiteCapabilityAssessment | null;
    performance: SitePerformanceProfile | null;
    protocol: ProtocolSiteAssessment | null;
    recommendation: SiteRecommendation | null;
  }>;
  evidence: FeasibilityEvidence[];
  blockers: FeasibilityBlocker[];
  derivedBlockers: FeasibilityBlocker[];
  governance: GovernanceDecision[];
  handoff: HandoffPackage[];
  readiness: AssessmentReadinessSnapshot;
};
