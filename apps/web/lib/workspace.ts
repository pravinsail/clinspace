export type WorkspaceCustomAttributeKind = "assumption" | "constraint";

export type WorkspaceCustomAttribute = {
  id: string | null;
  workspaceId: string | null;
  kind: WorkspaceCustomAttributeKind;
  name: string;
  value: string;
  valueType: "text" | "number" | "boolean" | "date" | "enum";
  operator: string | null;
  unit: string | null;
  notes: string | null;
};

export type WorkspaceCustomCheck = {
  id: string | null;
  workspaceId: string | null;
  checkName: string;
  checkScope: "Program" | "Protocol" | "Site";
  requirementLevel: "Required" | "Optional";
  status: "Not checked" | "Partially checked" | "Checked" | "Needs external data" | "Needs CRO/service";
  rationale: string | null;
  actionNeeded: string | null;
};

export type StudyWorkspaceAssumption = {
  id: string | null;
  sourceSystem: string;
  sourceStudyId: string;
  scenarioName: string;
  plannedSiteCount: number | null;
  plannedCountryCount: number | null;
  targetCountries: string[];
  recruitmentMonths: number | null;
  startupDays: number | null;
  irbDays: number | null;
  contractDays: number | null;
  siteActivationDays: number | null;
  screenFailRate: number | null;
  dropoutRate: number | null;
  monthlyEnrollmentTarget: number | null;
  protocolVersion: string | null;
  targetActiveSites: number | null;
  imagingRequired: string | null;
  centralLabRequired: boolean | null;
  pharmacyRequired: boolean | null;
  storageRequirement: string | null;
  digitalComponentRequired: boolean | null;
  diversityObjective: string | null;
  procedureBurdenScore: number | null;
  visitBurdenScore: number | null;
  eligibilityRestrictivenessScore: number | null;
  safetyMonitoringComplexityScore: number | null;
  dataCaptureComplexityScore: number | null;
  customAttributes: WorkspaceCustomAttribute[];
  customChecks: WorkspaceCustomCheck[];
  notes: string | null;
  updatedAt: string | null;
};

export const defaultWorkspaceAssumption = (
  sourceStudyId: string,
  targetCountries: string[] = []
): StudyWorkspaceAssumption => ({
  id: null,
  sourceSystem: "clinicaltrials_gov",
  sourceStudyId,
  scenarioName: "Baseline",
  plannedSiteCount: targetCountries.length || 2,
  plannedCountryCount: targetCountries.length || 2,
  targetCountries,
  recruitmentMonths: 12,
  startupDays: 90,
  irbDays: 30,
  contractDays: 30,
  siteActivationDays: 30,
  screenFailRate: 0.25,
  dropoutRate: 0.1,
  monthlyEnrollmentTarget: 10,
  protocolVersion: "v1.0",
  targetActiveSites: targetCountries.length || 2,
  imagingRequired: "None",
  centralLabRequired: false,
  pharmacyRequired: false,
  storageRequirement: "Ambient",
  digitalComponentRequired: false,
  diversityObjective: "Improve access across selected geographies.",
  procedureBurdenScore: 3,
  visitBurdenScore: 3,
  eligibilityRestrictivenessScore: 3,
  safetyMonitoringComplexityScore: 3,
  dataCaptureComplexityScore: 3,
  customAttributes: [],
  customChecks: [],
  notes: "Initial baseline assumptions generated from normalized study footprint.",
  updatedAt: null
});

export const demoWorkspaceScenarios = (
  sourceStudyId: string,
  targetCountries: string[] = []
): StudyWorkspaceAssumption[] => {
  const baseline = defaultWorkspaceAssumption(sourceStudyId, targetCountries);

  return [
    baseline,
    {
      ...baseline,
      scenarioName: "Conservative",
      recruitmentMonths: (baseline.recruitmentMonths ?? 12) + 6,
      irbDays: (baseline.irbDays ?? 30) + 15,
      contractDays: (baseline.contractDays ?? 30) + 15,
      siteActivationDays: (baseline.siteActivationDays ?? 30) + 20,
      screenFailRate: 0.32,
      dropoutRate: 0.14,
      monthlyEnrollmentTarget: 8,
      targetActiveSites: Math.max((baseline.targetActiveSites ?? 2) - 1, 1),
      procedureBurdenScore: 4,
      visitBurdenScore: 4,
      eligibilityRestrictivenessScore: 4,
      notes: "Conservative scenario with slower startup and tougher recruitment."
    },
    {
      ...baseline,
      scenarioName: "Aggressive",
      recruitmentMonths: Math.max((baseline.recruitmentMonths ?? 12) - 2, 6),
      irbDays: Math.max((baseline.irbDays ?? 30) - 5, 10),
      contractDays: Math.max((baseline.contractDays ?? 30) - 5, 10),
      siteActivationDays: Math.max((baseline.siteActivationDays ?? 30) - 5, 10),
      screenFailRate: 0.18,
      dropoutRate: 0.08,
      monthlyEnrollmentTarget: 14,
      targetActiveSites: (baseline.targetActiveSites ?? 2) + 1,
      digitalComponentRequired: true,
      procedureBurdenScore: 2.5,
      visitBurdenScore: 2.5,
      eligibilityRestrictivenessScore: 2.5,
      notes: "Aggressive scenario with stronger site activation and better patient flow."
    }
  ];
};
