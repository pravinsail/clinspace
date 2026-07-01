import type {
  AssessmentDocument,
  FeasibilityAssessment,
  FeasibilityBlocker,
  FeasibilityEvidence,
  GovernanceDecision,
  HandoffPackage,
  ProgramFeasibilityItem,
  ProtocolSiteAssessment,
  SiteCapabilityAssessment,
  SiteMaster,
  SitePerformanceProfile
} from "@/lib/feasibility/types";

// ─── ASSESSMENTS ─────────────────────────────────────────────────────────────

const assessments: FeasibilityAssessment[] = [
  {
    // AURORA-201 — NSCLC Phase 2 (In Review, main demo study)
    assessmentId: "asm-aurora201",
    sourceStudyId: "NCT00000002",
    protocolNumber: "CTF-NSC-2401",
    protocolVersion: "Draft v1.2",
    assessmentName: "AURORA-201 Feasibility Assessment",
    assessmentScope: "Program + Protocol + Site",
    assessmentStatus: "In Review",
    requestedBy: "VP Clinical Development",
    assessmentOwner: "Dr. Sarah Chen, Global Feasibility Lead",
    targetDecisionDate: "2026-05-20",
    createdAt: "2026-04-08T09:00:00.000Z",
    updatedAt: "2026-04-18T14:30:00.000Z"
  },
  {
    // SENTINEL-101 — GBM Phase 2 (Draft, early-stage with issues)
    assessmentId: "asm-sentinel101",
    sourceStudyId: "NCT00000001",
    protocolNumber: "CTF-GBM-2401",
    protocolVersion: "v0.8 — Concept Sheet",
    assessmentName: "SENTINEL-101 Feasibility Assessment",
    assessmentScope: "Program + Protocol + Site",
    assessmentStatus: "Draft",
    requestedBy: "Portfolio Planning Committee",
    assessmentOwner: "Dr. Marcus Webb, Rare Disease Feasibility",
    targetDecisionDate: "2026-06-01",
    createdAt: "2026-04-05T09:00:00.000Z",
    updatedAt: "2026-04-18T10:00:00.000Z"
  },
  {
    // HARMONY-301 — RA Phase 3 (Approved, retrospective showcase)
    assessmentId: "asm-harmony301",
    sourceStudyId: "NCT00000003",
    protocolNumber: "CTF-RA-2310",
    protocolVersion: "v2.1 — Final",
    assessmentName: "HARMONY-301 Feasibility Assessment",
    assessmentScope: "Program + Protocol + Site",
    assessmentStatus: "Approved",
    requestedBy: "Clinical Operations",
    assessmentOwner: "Dr. Priya Nair, Global Feasibility Lead",
    targetDecisionDate: "2026-01-15",
    createdAt: "2025-12-01T09:00:00.000Z",
    updatedAt: "2026-01-18T16:00:00.000Z"
  }
];

// ─── DOCUMENTS ────────────────────────────────────────────────────────────────

const documents: AssessmentDocument[] = [
  // AURORA-201 (NSCLC) — 2 missing final-selection docs = key blocker story
  { assessmentDocumentId: "aur-doc-1", assessmentId: "asm-aurora201", documentRequirementId: "req-1", documentName: "Protocol synopsis v1.2", protocolRequired: true, finalSelectionRequired: true, status: "Approved", owner: "Dr. James Harrington, Medical Director", evidenceLink: "etmf://aurora201/CTF-NSC-2401-synopsis-v1.2", versionDate: "2026-04-10", notes: null, available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "aur-doc-2", assessmentId: "asm-aurora201", documentRequirementId: "req-2", documentName: "Inclusion / exclusion criteria (draft)", protocolRequired: true, finalSelectionRequired: true, status: "Draft available", owner: "Dr. Aisha Patel, Clinical Scientist", evidenceLink: "etmf://aurora201/IEC-draft-v0.4", versionDate: "2026-04-14", notes: "Pending medical review sign-off. PD-L1 threshold under discussion.", available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "aur-doc-3", assessmentId: "asm-aurora201", documentRequirementId: "req-3", documentName: "Schedule of assessments (SoA)", protocolRequired: true, finalSelectionRequired: true, status: "Draft available", owner: "Dr. Aisha Patel, Clinical Scientist", evidenceLink: "etmf://aurora201/SoA-draft-v0.3", versionDate: "2026-04-14", notes: "Visit schedule includes 12 on-site visits over 24 weeks. Burden score: 4.2/5.", available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "aur-doc-4", assessmentId: "asm-aurora201", documentRequirementId: "req-4", documentName: "Imaging charter (RECIST 1.1 + iRECIST)", protocolRequired: false, finalSelectionRequired: true, status: "Missing", owner: "BioCore Imaging Solutions (vendor)", evidenceLink: null, versionDate: null, notes: "Charter under negotiation with central imaging vendor. ETA: 2026-04-25. Blocks final site selection.", available: false, gateImpact: "Final site selection" },
  { assessmentDocumentId: "aur-doc-5", assessmentId: "asm-aurora201", documentRequirementId: "req-5", documentName: "Country-level recruitment strategy", protocolRequired: true, finalSelectionRequired: true, status: "Missing", owner: "Global Recruitment Team", evidenceLink: null, versionDate: null, notes: "US/UK strategy drafted internally; ES and DE still pending country leads.", available: false, gateImpact: "Final site selection" },
  { assessmentDocumentId: "aur-doc-6", assessmentId: "asm-aurora201", documentRequirementId: "req-6", documentName: "Central lab manual (Quest Diagnostics)", protocolRequired: true, finalSelectionRequired: false, status: "Draft available", owner: "Quest Diagnostics", evidenceLink: "etmf://aurora201/lab-manual-draft", versionDate: "2026-04-12", notes: null, available: true, gateImpact: "Protocol feasibility" },
  { assessmentDocumentId: "aur-doc-7", assessmentId: "asm-aurora201", documentRequirementId: "req-7", documentName: "Pharmacy dispensing and cold-chain SOP", protocolRequired: true, finalSelectionRequired: false, status: "Approved", owner: "Pharmaceutical Sciences", evidenceLink: "etmf://aurora201/pharmacy-sop-v2", versionDate: "2026-04-01", notes: null, available: true, gateImpact: "Protocol feasibility" }
];

// ─── PROGRAM FEASIBILITY ITEMS ────────────────────────────────────────────────

const programItems: ProgramFeasibilityItem[] = [
  // AURORA-201 (NSCLC) — 7 checks, weighted scoring → Conditional
  {
    programFeasibilityItemId: "aur-pg-1",
    assessmentId: "asm-aurora201",
    checkName: "Indication landscape and unmet need",
    weight: 0.15,
    score: 4.5,
    confidenceLevel: "High",
    evidenceRequired: "Disease landscape and competitive landscape review",
    evidenceStatus: "Approved",
    findingSummary: "NSCLC represents the leading cause of cancer mortality globally. EGFR-mutant 3rd-line patients (~12,000 eligible US/year) have limited approved options post-osimertinib. CTF-2241's bispecific mechanism addresses both immune evasion and angiogenesis — strong differentiation from existing checkpoint inhibitors. Precedent from Phase 1 dose-escalation data is compelling.",
    riskLevel: "Low",
    blockerFlag: false,
    mitigationAction: null,
    owner: "Dr. James Harrington, Medical Director"
  },
  {
    programFeasibilityItemId: "aur-pg-2",
    assessmentId: "asm-aurora201",
    checkName: "Country and region operability",
    weight: 0.15,
    score: 3.8,
    confidenceLevel: "Medium",
    evidenceRequired: "Country matrix: regulatory, startup timelines, reimbursement context",
    evidenceStatus: "Draft available",
    findingSummary: "US (FDA IND active) and UK (MHRA CTA in progress) are operationally strong. Spain (AEMPS) typically 60–90 days for approval and is viable. Germany (BfArM) has regulatory complexity but sites are strong performers. France (ANSM) added late — startup timelines uncertain. Recommend confirming FR site contracts before committing to 6-site plan.",
    riskLevel: "Medium",
    blockerFlag: false,
    mitigationAction: "Lock country allocation by 2026-05-01. Germany and France require confirmed startup timeline from CRO.",
    owner: "Dr. Sarah Chen, Feasibility Lead"
  },
  {
    programFeasibilityItemId: "aur-pg-3",
    assessmentId: "asm-aurora201",
    checkName: "Patient epidemiology and pool sizing",
    weight: 0.20,
    score: 3.2,
    confidenceLevel: "Medium",
    evidenceRequired: "Epidemiology review + IQVIA prescription data + site patient pool confirmation",
    evidenceStatus: "Verified",
    findingSummary: "NSCLC incidence: ~238,000 US (2024), ~50,000 UK, ~30,000 DE, ~29,000 ES, ~54,000 FR. EGFR-mutant subset: ~15% of NSCLC. 3rd-line eligible after osimertinib and platinum failure: estimated 8–12% of EGFR+ patients. Net recruitable pool across 6 sites estimated at 740–920 patients. With 30% screen fail and protocol exclusions (brain mets, ECOG >2), net eligible estimated at 420–520. Target: 240 enrolled. Achievable but leaves limited buffer for site underperformance.",
    riskLevel: "Medium",
    blockerFlag: false,
    mitigationAction: "Activate contingency site (Dana-Farber or MSKCC satellite) if enrollment pace falls below 85% of target at month 6.",
    owner: "Dr. Yuki Tanaka, Epidemiology Lead"
  },
  {
    programFeasibilityItemId: "aur-pg-4",
    assessmentId: "asm-aurora201",
    checkName: "Competitive trial landscape",
    weight: 0.15,
    score: 2.5,
    confidenceLevel: "Medium",
    evidenceRequired: "ClinicalTrials.gov scan + IQVIA Trials Tracker + site interviews",
    evidenceStatus: "Verified",
    findingSummary: "High competitive pressure identified. ClinicalTrials.gov shows 14 active Phase 2/3 trials in EGFR+ NSCLC at the candidate sites as of April 2026. MD Anderson is running 3 competing IO trials. MSK has 2 active EGFR-directed trials. Christie and Gustave Roussy have the lowest competing trial load. Berlin Charité has 1 direct competitor (anti-PD-1 combo). Competing trial burden is the highest risk factor for enrollment velocity.",
    riskLevel: "High",
    blockerFlag: false,
    mitigationAction: "Negotiate exclusivity windows with MD Anderson and MSK. Preferentially allocate enrollment quota to Christie and Gustave Roussy where competition is lower. Add a 7th site (e.g. Vall d'Hebron, Barcelona) to reduce dependence on high-competition US sites.",
    owner: "Dr. Sarah Chen, Feasibility Lead"
  },
  {
    programFeasibilityItemId: "aur-pg-5",
    assessmentId: "asm-aurora201",
    checkName: "Portfolio timeline and budget fit",
    weight: 0.15,
    score: 3.5,
    confidenceLevel: "High",
    evidenceRequired: "Portfolio prioritization review + ClinDev budget sign-off",
    evidenceStatus: "Draft available",
    findingSummary: "AURORA-201 is gating Phase 3 decision expected Q1 2028. Current timeline (18-month enrollment, 24-week follow-up) yields data readout in Q4 2027 — meeting the gate. Budget of $42M is approved contingent on site count ≤6. Adding a 7th site would require budget amendment (+$2.1M). Recommend holding at 6 sites but maintaining contingency allocation.",
    riskLevel: "Medium",
    blockerFlag: false,
    mitigationAction: "Preserve 10% enrollment contingency in timeline. Flag budget amendment to Finance if 7th site is needed.",
    owner: "Rachel Kim, Program Finance"
  },
  {
    programFeasibilityItemId: "aur-pg-6",
    assessmentId: "asm-aurora201",
    checkName: "CRO and operating model readiness",
    weight: 0.10,
    score: 4.0,
    confidenceLevel: "Medium",
    evidenceRequired: "CRO proposal + resourcing plan",
    evidenceStatus: "Verified",
    findingSummary: "ICON plc selected as CRO. Master service agreement in place. Oncology CRA pool confirmed for US, UK, DE. France CRA resource coverage flagged as partial — 1 dedicated CRA allocated vs 2 recommended for Gustave Roussy site complexity. Central monitoring plan agreed. Medical monitoring cadence: biweekly during enrollment.",
    riskLevel: "Medium",
    blockerFlag: false,
    mitigationAction: "Escalate France CRA resourcing gap to ICON account team. Interim remote monitoring to cover until second CRA onboarded.",
    owner: "Operations Lead, ICON plc"
  },
  {
    programFeasibilityItemId: "aur-pg-7",
    assessmentId: "asm-aurora201",
    checkName: "Patient diversity and access equity",
    weight: 0.10,
    score: 2.4,
    confidenceLevel: "Low",
    evidenceRequired: "Diversity plan + community site analysis + FDA DEPICT Act readiness review",
    evidenceStatus: "Draft available",
    findingSummary: "Current 6-site plan is predominantly academic oncology centers — predominantly white and higher socioeconomic patient populations. MD Anderson has strong Hispanic outreach but no formal diversity recruitment plan submitted. No community oncology sites in the current list. EGFR mutation prevalence is higher in East Asian populations (~40% vs ~12% in Western cohorts) — the plan should include at least one site with strong East Asian patient access (e.g. UCSF or Toronto Princess Margaret). FDA will likely request diversity action plan at IND review.",
    riskLevel: "High",
    blockerFlag: false,
    mitigationAction: "Add minimum 1 community oncology site with Asian and Hispanic patient access. Submit Diversity Action Plan to FDA by 2026-06-01. Consider partnership with Asian oncology networks (TROG, KCSG).",
    owner: "Dr. Amara Osei, Patient Access Lead"
  }
];

// ─── SITES ────────────────────────────────────────────────────────────────────

const sites: SiteMaster[] = [
  // AURORA-201 (NSCLC) — 6 sites across 4 countries
  {
    siteId: "AUR-S001",
    sourceStudyId: "NCT00000002",
    facilityName: "MD Anderson Cancer Center",
    country: "US",
    city: "Houston, TX",
    siteType: "Academic",
    piName: "Dr. Elena Rodriguez",
    piSpecialty: "Thoracic Oncology",
    preferredSiteFlag: true,
    priorSponsorExperience: true,
    diversityReach: "High",
    contactStatus: "Active"
  },
  {
    siteId: "AUR-S002",
    sourceStudyId: "NCT00000002",
    facilityName: "Memorial Sloan Kettering Cancer Center",
    country: "US",
    city: "New York, NY",
    siteType: "Academic",
    piName: "Dr. James Chen",
    piSpecialty: "Thoracic Oncology",
    preferredSiteFlag: true,
    priorSponsorExperience: true,
    diversityReach: "Medium",
    contactStatus: "Active"
  },
  {
    siteId: "AUR-S003",
    sourceStudyId: "NCT00000002",
    facilityName: "The Christie NHS Foundation Trust",
    country: "GB",
    city: "Manchester",
    siteType: "Academic",
    piName: "Dr. Fiona Blackwell",
    piSpecialty: "Medical Oncology",
    preferredSiteFlag: true,
    priorSponsorExperience: true,
    diversityReach: "Medium",
    contactStatus: "Active"
  },
  {
    siteId: "AUR-S004",
    sourceStudyId: "NCT00000002",
    facilityName: "Hospital Universitario La Paz — Oncología Médica",
    country: "ES",
    city: "Madrid",
    siteType: "Hospital",
    piName: "Dr. Carlos Almenara",
    piSpecialty: "Oncología Médica",
    preferredSiteFlag: false,
    priorSponsorExperience: true,
    diversityReach: "High",
    contactStatus: "Active"
  },
  {
    siteId: "AUR-S005",
    sourceStudyId: "NCT00000002",
    facilityName: "Charité — Universitätsmedizin Berlin, Thoracic Oncology",
    country: "DE",
    city: "Berlin",
    siteType: "Academic",
    piName: "Dr. Klaus Weber",
    piSpecialty: "Pneumologie / Onkologie",
    preferredSiteFlag: false,
    priorSponsorExperience: false,
    diversityReach: "Low",
    contactStatus: "Active"
  },
  {
    siteId: "AUR-S006",
    sourceStudyId: "NCT00000002",
    facilityName: "Gustave Roussy Cancer Campus",
    country: "FR",
    city: "Villejuif",
    siteType: "Academic",
    piName: "Dr. Sophie Marchand",
    piSpecialty: "Oncologie Médicale",
    preferredSiteFlag: false,
    priorSponsorExperience: false,
    diversityReach: "Medium",
    contactStatus: "Active"
  }
];

// ─── CAPABILITIES ─────────────────────────────────────────────────────────────

const capabilities: SiteCapabilityAssessment[] = [
  {
    capabilityAssessmentId: "aur-cap-1",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S001",
    crcSupport: "Dedicated",
    crcFte: 2.5,
    piAvailability: "High",
    pharmacyAvailable: true,
    storageCapability: "-80C",
    centrifugeAvailable: true,
    sampleProcessingAvailable: true,
    imagingAvailable: "On-site",
    centralLabShippingAvailable: true,
    edcExperience: "Expert",
    esourceReadiness: "Ready",
    remoteMonitoringReadiness: "Ready"
  },
  {
    capabilityAssessmentId: "aur-cap-2",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S002",
    crcSupport: "Dedicated",
    crcFte: 2.0,
    piAvailability: "High",
    pharmacyAvailable: true,
    storageCapability: "-80C",
    centrifugeAvailable: true,
    sampleProcessingAvailable: true,
    imagingAvailable: "On-site",
    centralLabShippingAvailable: true,
    edcExperience: "Expert",
    esourceReadiness: "Ready",
    remoteMonitoringReadiness: "Ready"
  },
  {
    capabilityAssessmentId: "aur-cap-3",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S003",
    crcSupport: "Dedicated",
    crcFte: 1.5,
    piAvailability: "High",
    pharmacyAvailable: true,
    storageCapability: "-80C",
    centrifugeAvailable: true,
    sampleProcessingAvailable: true,
    imagingAvailable: "On-site",
    centralLabShippingAvailable: true,
    edcExperience: "Expert",
    esourceReadiness: "Ready",
    remoteMonitoringReadiness: "Ready"
  },
  {
    capabilityAssessmentId: "aur-cap-4",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S004",
    crcSupport: "Shared",
    crcFte: 1.0,
    piAvailability: "Moderate",
    pharmacyAvailable: true,
    storageCapability: "-80C",
    centrifugeAvailable: true,
    sampleProcessingAvailable: true,
    imagingAvailable: "On-site",
    centralLabShippingAvailable: true,
    edcExperience: "Proficient",
    esourceReadiness: "Partial",
    remoteMonitoringReadiness: "Ready"
  },
  {
    capabilityAssessmentId: "aur-cap-5",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S005",
    crcSupport: "Shared",
    crcFte: 1.0,
    piAvailability: "Moderate",
    pharmacyAvailable: true,
    storageCapability: "-20C",
    centrifugeAvailable: true,
    sampleProcessingAvailable: true,
    imagingAvailable: "On-site",
    centralLabShippingAvailable: true,
    edcExperience: "Proficient",
    esourceReadiness: "Ready",
    remoteMonitoringReadiness: "Partial"
  },
  {
    capabilityAssessmentId: "aur-cap-6",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S006",
    crcSupport: "Dedicated",
    crcFte: 1.5,
    piAvailability: "High",
    pharmacyAvailable: true,
    storageCapability: "-80C",
    centrifugeAvailable: true,
    sampleProcessingAvailable: true,
    imagingAvailable: "On-site",
    centralLabShippingAvailable: true,
    edcExperience: "Proficient",
    esourceReadiness: "Partial",
    remoteMonitoringReadiness: "Partial"
  }
];

// ─── PERFORMANCE PROFILES ─────────────────────────────────────────────────────

const performance: SitePerformanceProfile[] = [
  // AURORA-201 — historical performance from prior ClinSpace Therapeutics trials
  { performanceProfileId: "aur-perf-1", assessmentId: "asm-aurora201", siteId: "AUR-S001", startupDays: 68, performanceScore: 4.8, startupReadinessScore: 5.0, qualityScore: 4.9, enrollmentScore: 4.6, notes: "Top enroller in CTF-NSC-1901 Phase 1 (recruited 18/20 patients on time). Zero SDV findings in last audit." },
  { performanceProfileId: "aur-perf-2", assessmentId: "asm-aurora201", siteId: "AUR-S002", startupDays: 74, performanceScore: 4.5, startupReadinessScore: 4.5, qualityScore: 4.7, enrollmentScore: 4.3, notes: "Strong performer. 2 competing trials active — enrollment quota should be capped at 30 patients to avoid over-reliance." },
  { performanceProfileId: "aur-perf-3", assessmentId: "asm-aurora201", siteId: "AUR-S003", startupDays: 82, performanceScore: 4.2, startupReadinessScore: 4.0, qualityScore: 4.4, enrollmentScore: 4.0, notes: "Christie is the anchor EU site. NHS administrative processes add ~15 days vs private sites. Excellent data quality history." },
  { performanceProfileId: "aur-perf-4", assessmentId: "asm-aurora201", siteId: "AUR-S004", startupDays: 98, performanceScore: 3.6, startupReadinessScore: 3.5, qualityScore: 3.8, enrollmentScore: 3.4, notes: "La Paz has prior experience with ClinSpace Biologics but not ClinSpace Therapeutics. Startup time may run long. Good referral network from regional oncology units." },
  { performanceProfileId: "aur-perf-5", assessmentId: "asm-aurora201", siteId: "AUR-S005", startupDays: 115, performanceScore: 3.1, startupReadinessScore: 3.0, qualityScore: 3.4, enrollmentScore: 2.8, notes: "First-time site for ClinSpace Therapeutics. BfArM regulatory timeline adds risk. Strong PI but limited study experience with bispecific antibodies. Recommend close monitoring in first 90 days." },
  { performanceProfileId: "aur-perf-6", assessmentId: "asm-aurora201", siteId: "AUR-S006", startupDays: 105, performanceScore: 3.4, startupReadinessScore: 3.2, qualityScore: 3.6, enrollmentScore: 3.0, notes: "First-time site. Gustave Roussy has excellent NSCLC patient volume and PI is a KOL. ANSM timeline historically 75–90 days. CRA resourcing gap noted (1 CRA vs 2 recommended)." }
];

// ─── PROTOCOL SITE ASSESSMENTS ────────────────────────────────────────────────

const protocol: ProtocolSiteAssessment[] = [
  // AURORA-201 — enrollment model based on EGFR+ 3rd-line eligibility
  {
    protocolSiteAssessmentId: "aur-ps-1",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S001",
    estimatedTotalPatients: 3200,
    estimatedEligiblePatients: 42,
    expectedScreeningsPerMonth: 3.8,
    expectedRandomizationsPerMonth: 2.4,
    expectedScreenFailureRate: 0.28,
    expectedDropoutRate: 0.09,
    competingTrialsCount: 3,
    referralNetworkStrength: "Strong",
    recruitmentPlanQuality: "Strong",
    siteInterestLevel: "High",
    patientEstimateConfidence: "High",
    procedureFit: "Full",
    labFit: "Full",
    pharmacyFit: "Full",
    imagingFit: "Full"
  },
  {
    protocolSiteAssessmentId: "aur-ps-2",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S002",
    estimatedTotalPatients: 2800,
    estimatedEligiblePatients: 35,
    expectedScreeningsPerMonth: 3.2,
    expectedRandomizationsPerMonth: 2.0,
    expectedScreenFailureRate: 0.30,
    expectedDropoutRate: 0.10,
    competingTrialsCount: 2,
    referralNetworkStrength: "Strong",
    recruitmentPlanQuality: "Strong",
    siteInterestLevel: "High",
    patientEstimateConfidence: "High",
    procedureFit: "Full",
    labFit: "Full",
    pharmacyFit: "Full",
    imagingFit: "Full"
  },
  {
    protocolSiteAssessmentId: "aur-ps-3",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S003",
    estimatedTotalPatients: 1800,
    estimatedEligiblePatients: 28,
    expectedScreeningsPerMonth: 2.8,
    expectedRandomizationsPerMonth: 1.8,
    expectedScreenFailureRate: 0.32,
    expectedDropoutRate: 0.08,
    competingTrialsCount: 1,
    referralNetworkStrength: "Strong",
    recruitmentPlanQuality: "Strong",
    siteInterestLevel: "High",
    patientEstimateConfidence: "High",
    procedureFit: "Full",
    labFit: "Full",
    pharmacyFit: "Full",
    imagingFit: "Full"
  },
  {
    protocolSiteAssessmentId: "aur-ps-4",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S004",
    estimatedTotalPatients: 1400,
    estimatedEligiblePatients: 22,
    expectedScreeningsPerMonth: 2.2,
    expectedRandomizationsPerMonth: 1.4,
    expectedScreenFailureRate: 0.35,
    expectedDropoutRate: 0.11,
    competingTrialsCount: 1,
    referralNetworkStrength: "Strong",
    recruitmentPlanQuality: "Adequate",
    siteInterestLevel: "High",
    patientEstimateConfidence: "Medium",
    procedureFit: "Full",
    labFit: "Full",
    pharmacyFit: "Full",
    imagingFit: "Partial"
  },
  {
    protocolSiteAssessmentId: "aur-ps-5",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S005",
    estimatedTotalPatients: 1600,
    estimatedEligiblePatients: 18,
    expectedScreeningsPerMonth: 1.8,
    expectedRandomizationsPerMonth: 1.0,
    expectedScreenFailureRate: 0.40,
    expectedDropoutRate: 0.13,
    competingTrialsCount: 1,
    referralNetworkStrength: "Partial",
    recruitmentPlanQuality: "Adequate",
    siteInterestLevel: "Moderate",
    patientEstimateConfidence: "Medium",
    procedureFit: "Full",
    labFit: "Partial",
    pharmacyFit: "Full",
    imagingFit: "Full"
  },
  {
    protocolSiteAssessmentId: "aur-ps-6",
    assessmentId: "asm-aurora201",
    siteId: "AUR-S006",
    estimatedTotalPatients: 2200,
    estimatedEligiblePatients: 30,
    expectedScreeningsPerMonth: 3.0,
    expectedRandomizationsPerMonth: 1.8,
    expectedScreenFailureRate: 0.32,
    expectedDropoutRate: 0.09,
    competingTrialsCount: 0,
    referralNetworkStrength: "Strong",
    recruitmentPlanQuality: "Adequate",
    siteInterestLevel: "High",
    patientEstimateConfidence: "Medium",
    procedureFit: "Full",
    labFit: "Full",
    pharmacyFit: "Full",
    imagingFit: "Full"
  }
];

// ─── EVIDENCE ─────────────────────────────────────────────────────────────────

const evidence: FeasibilityEvidence[] = [
  // AURORA-201
  { evidenceId: "aur-ev-1", assessmentId: "asm-aurora201", entityType: "program", entityId: "aur-pg-1", evidenceType: "Disease landscape review", evidenceSource: "Internal medical affairs report: NSCLC Landscape Q1 2026 (Dr. Harrington, Medical Director)", evidenceLink: "sharepoint://medical-affairs/NSCLC-landscape-Q1-2026.pdf", evidenceOwner: "Dr. James Harrington", evidenceVersionDate: "2026-04-02", confidenceLevel: "High", supportsCheck: "Indication landscape and unmet need", status: "Available" },
  { evidenceId: "aur-ev-2", assessmentId: "asm-aurora201", entityType: "program", entityId: "aur-pg-3", evidenceType: "Epidemiology analysis", evidenceSource: "IQVIA MIDAS + Globocan 2024 — EGFR+ NSCLC incidence model by country and line of therapy", evidenceLink: "sharepoint://feasibility/AURORA-epi-model-v2.xlsx", evidenceOwner: "Dr. Yuki Tanaka", evidenceVersionDate: "2026-04-10", confidenceLevel: "High", supportsCheck: "Patient epidemiology and pool sizing", status: "Available" },
  { evidenceId: "aur-ev-3", assessmentId: "asm-aurora201", entityType: "program", entityId: "aur-pg-4", evidenceType: "Competitive intelligence scan", evidenceSource: "ClinicalTrials.gov + IQVIA Trials Tracker (April 2026 snapshot) — 14 active NSCLC trials at candidate sites", evidenceLink: "sharepoint://feasibility/AURORA-competition-scan-Apr2026.pdf", evidenceOwner: "Dr. Sarah Chen", evidenceVersionDate: "2026-04-15", confidenceLevel: "Medium", supportsCheck: "Competitive trial landscape", status: "Available" },
  { evidenceId: "aur-ev-4", assessmentId: "asm-aurora201", entityType: "site", entityId: "AUR-S001", evidenceType: "Site questionnaire response", evidenceSource: "ClinSpace Feasibility Portal — MD Anderson response (PI: Dr. Rodriguez, CRC: J. Martinez)", evidenceLink: "portal://feasibility/AURORA-S001-SQ-response", evidenceOwner: "Dr. Elena Rodriguez", evidenceVersionDate: "2026-04-12", confidenceLevel: "High", supportsCheck: "Site patient pool and interest", status: "Available" },
  { evidenceId: "aur-ev-5", assessmentId: "asm-aurora201", entityType: "site", entityId: "AUR-S002", evidenceType: "Site questionnaire response", evidenceSource: "ClinSpace Feasibility Portal — MSK response (PI: Dr. Chen, CRC: T. Nguyen)", evidenceLink: "portal://feasibility/AURORA-S002-SQ-response", evidenceOwner: "Dr. James Chen", evidenceVersionDate: "2026-04-12", confidenceLevel: "High", supportsCheck: "Site patient pool and interest", status: "Available" },
  { evidenceId: "aur-ev-6", assessmentId: "asm-aurora201", entityType: "site", entityId: "AUR-S003", evidenceType: "Site questionnaire response", evidenceSource: "ClinSpace Feasibility Portal — Christie response (PI: Dr. Blackwell, CRC: R. Patel)", evidenceLink: "portal://feasibility/AURORA-S003-SQ-response", evidenceOwner: "Dr. Fiona Blackwell", evidenceVersionDate: "2026-04-13", confidenceLevel: "High", supportsCheck: "Site patient pool and interest", status: "Available" },
  { evidenceId: "aur-ev-7", assessmentId: "asm-aurora201", entityType: "document", entityId: "aur-doc-4", evidenceType: "Vendor communication", evidenceSource: "Email from BioCore Imaging Solutions — imaging charter delivery delayed to 2026-04-25 due to RECIST harmonisation review", evidenceLink: null, evidenceOwner: "BioCore Imaging Solutions", evidenceVersionDate: "2026-04-16", confidenceLevel: "Low", supportsCheck: "Imaging charter delivery timeline", status: "Pending" },
  { evidenceId: "aur-ev-8", assessmentId: "asm-aurora201", entityType: "program", entityId: "aur-pg-7", evidenceType: "Regulatory feedback", evidenceSource: "FDA Type B meeting briefing document — FDA requested Diversity Action Plan at next IND update", evidenceLink: "sharepoint://regulatory/AURORA-FDA-typeB-Q1-2026-summary.pdf", evidenceOwner: "Dr. Amara Osei", evidenceVersionDate: "2026-03-28", confidenceLevel: "High", supportsCheck: "Patient diversity and access equity", status: "Available" }
];

// ─── BLOCKERS ─────────────────────────────────────────────────────────────────

const blockers: FeasibilityBlocker[] = [
  {
    blockerId: "aur-blk-1",
    assessmentId: "asm-aurora201",
    entityType: "document",
    entityId: "aur-doc-4",
    blockerType: "Missing final-selection document",
    severity: "Critical",
    blockerReason: "Imaging charter (RECIST 1.1 + iRECIST) not available. Blocks confirmation of imaging capability requirements at Charité and La Paz, both of which have conditional imaging fit. Cannot confirm final-selection gate without this document.",
    mitigationAction: "BioCore Imaging Solutions to deliver charter by 2026-04-25. Feasibility lead to confirm site imaging compliance against charter within 48h of receipt.",
    mitigationOwner: "Dr. Sarah Chen / BioCore Imaging",
    mitigationDueDate: "2026-04-25",
    mitigationStatus: "In Progress",
    reassessmentRequired: true,
    closedAt: null
  },
  {
    blockerId: "aur-blk-2",
    assessmentId: "asm-aurora201",
    entityType: "document",
    entityId: "aur-doc-5",
    blockerType: "Missing final-selection document",
    severity: "Critical",
    blockerReason: "Country-level recruitment strategy missing for Spain and Germany. Without confirmed recruitment channels and referral agreements at La Paz and Charité, enrollment projections for those sites cannot be validated. Governance committee will not approve site selection without this document.",
    mitigationAction: "Country lead for ES (Ana Morales) and DE (Stefan Vogel) to submit country strategies by 2026-04-22. US and UK strategies already reviewed and accepted.",
    mitigationOwner: "Ana Morales (ES) / Stefan Vogel (DE)",
    mitigationDueDate: "2026-04-22",
    mitigationStatus: "Mitigation Proposed",
    reassessmentRequired: true,
    closedAt: null
  },
  {
    blockerId: "aur-blk-3",
    assessmentId: "asm-aurora201",
    entityType: "program",
    entityId: "aur-pg-7",
    blockerType: "Governance",
    severity: "High",
    blockerReason: "FDA has requested a Diversity Action Plan (DAP) at the next IND update meeting. Without a DAP, FDA may place a partial clinical hold on enrollment at US sites once the IND is updated for Phase 2. Current site list has no community oncology sites and only 1 of 6 sites has documented Asian-patient outreach.",
    mitigationAction: "Patient access team to draft DAP for FDA by 2026-06-01. Evaluate adding UCSF (strong Asian-American patient reach) or a CommunityHEALTH Oncology partner site. Amara Osei leading.",
    mitigationOwner: "Dr. Amara Osei, Patient Access Lead",
    mitigationDueDate: "2026-06-01",
    mitigationStatus: "In Progress",
    reassessmentRequired: false,
    closedAt: null
  },
  {
    blockerId: "aur-blk-4",
    assessmentId: "asm-aurora201",
    entityType: "site",
    entityId: "AUR-S006",
    blockerType: "Capability",
    severity: "Medium",
    blockerReason: "Gustave Roussy has only 1 CRA allocated vs 2 recommended for a 30-patient, complex bispecific antibody trial. Under-resourcing increases SDV backlog risk and could trigger protocol deviations. ANSM approval timeline for France adds further startup risk.",
    mitigationAction: "Escalate CRA resourcing to ICON account team. Negotiate dedicated second CRA starting month 2. Implement enhanced remote monitoring in month 1 as bridge.",
    mitigationOwner: "ICON plc Account Manager",
    mitigationDueDate: "2026-05-01",
    mitigationStatus: "Open",
    reassessmentRequired: false,
    closedAt: null
  }
];

// ─── GOVERNANCE DECISIONS ─────────────────────────────────────────────────────

const governance: GovernanceDecision[] = [
  {
    decisionId: "aur-gov-1",
    assessmentId: "asm-aurora201",
    decisionFor: "Assessment intake",
    decisionType: "Intake",
    decisionStatus: "Approved",
    approvedBy: "Dr. Sarah Chen, Global Feasibility Lead",
    decisionDate: "2026-04-08",
    decisionRationale: "Scope agreed: Program + Protocol + Site. Owner assigned. Target decision date 2026-05-20 aligned to Phase 3 portfolio gate. Budget line confirmed.",
    conditions: null
  },
  {
    decisionId: "aur-gov-2",
    assessmentId: "asm-aurora201",
    decisionFor: "Program feasibility review",
    decisionType: "Program",
    decisionStatus: "Conditional",
    approvedBy: "VP Clinical Development",
    decisionDate: "2026-04-18",
    decisionRationale: "Program score: 3.27 (Conditional). Indication and pool sizing are strong. Competitive landscape and diversity scores are below threshold. Conditional approval to proceed to site selection, subject to: (1) diversity action plan submitted to FDA by 2026-06-01, (2) competitive landscape mitigation plan agreed with CRO.",
    conditions: "Diversity Action Plan to FDA by 2026-06-01. Competitive mitigation plan (site quota rebalancing + potential 7th site) by 2026-05-01."
  },
  {
    decisionId: "aur-gov-3",
    assessmentId: "asm-aurora201",
    decisionFor: "Site selection",
    decisionType: "Site selection",
    decisionStatus: "Pending",
    approvedBy: null,
    decisionDate: null,
    decisionRationale: "Awaiting: (1) imaging charter from BioCore, (2) ES and DE country recruitment strategies. Expected submission 2026-04-25.",
    conditions: "Final-selection gate must be cleared (all final-selection documents available) before site selection can be approved."
  }
];

// ─── HANDOFF PACKAGES ─────────────────────────────────────────────────────────

const handoff: HandoffPackage[] = [
  {
    handoffId: "aur-handoff-1",
    assessmentId: "asm-aurora201",
    handoffTargetSystem: "Study Startup / CTMS",
    handoffPackageType: "Site selection + startup package",
    handoffOwner: "Tom Flanagan, Study Startup Lead",
    handoffStatus: "Not ready",
    handoffDate: null,
    ctmsUpdateStatus: null,
    etmfUpdateStatus: null,
    startupTrackerStatus: "Pending final-selection gate",
    notes: "CTMS site records pre-built for 6 sites. Pending document gate closure before handoff. IRB submissions at MD Anderson and MSK ready to go."
  },
  {
    handoffId: "aur-handoff-2",
    assessmentId: "asm-aurora201",
    handoffTargetSystem: "eTMF (Veeva Vault)",
    handoffPackageType: "Protocol and regulatory file package",
    handoffOwner: "Laura Simmons, Regulatory Affairs",
    handoffStatus: "Ready for handoff",
    handoffDate: null,
    ctmsUpdateStatus: null,
    etmfUpdateStatus: "In progress",
    startupTrackerStatus: "Pending CTMS handoff",
    notes: "Protocol synopsis and SoA filed. Imaging charter and recruitment strategy to be added on receipt."
  }
];

// ═══════════════════════════════════════════════════════════════════════════════
// SENTINEL-101 — Glioblastoma Phase 2 (Draft — early stage, many issues)
// ═══════════════════════════════════════════════════════════════════════════════

sites.push(
  {
    siteId: "SEN-S001",
    sourceStudyId: "NCT00000001",
    facilityName: "Mayo Clinic — Division of Neuro-Oncology",
    country: "US",
    city: "Rochester, MN",
    siteType: "Academic",
    piName: "Dr. Patrick Nguyen",
    piSpecialty: "Neuro-Oncology",
    preferredSiteFlag: true,
    priorSponsorExperience: true,
    diversityReach: "Medium",
    contactStatus: "Active"
  },
  {
    siteId: "SEN-S002",
    sourceStudyId: "NCT00000001",
    facilityName: "UCSF Medical Center — Neuro-Oncology Program",
    country: "US",
    city: "San Francisco, CA",
    siteType: "Academic",
    piName: "Dr. Rachel Kim",
    piSpecialty: "Neuro-Oncology",
    preferredSiteFlag: true,
    priorSponsorExperience: false,
    diversityReach: "High",
    contactStatus: "Active"
  },
  {
    siteId: "SEN-S003",
    sourceStudyId: "NCT00000001",
    facilityName: "University Medical Center Hamburg-Eppendorf",
    country: "DE",
    city: "Hamburg",
    siteType: "Academic",
    piName: "Dr. Andreas Müller",
    piSpecialty: "Neuroonkologie",
    preferredSiteFlag: false,
    priorSponsorExperience: true,
    diversityReach: "Low",
    contactStatus: "Active"
  }
);

documents.push(
  { assessmentDocumentId: "sen-doc-1", assessmentId: "asm-sentinel101", documentRequirementId: "req-s1", documentName: "Protocol concept sheet / synopsis", protocolRequired: true, finalSelectionRequired: true, status: "Draft available", owner: "Dr. Marcus Webb, Feasibility Lead", evidenceLink: "etmf://sentinel101/concept-v0.8", versionDate: "2026-04-03", notes: "Concept sheet only — full protocol not yet drafted. FGFR3 targeting mechanism requires specialist reviewer.", available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "sen-doc-2", assessmentId: "asm-sentinel101", documentRequirementId: "req-s2", documentName: "Inclusion / exclusion criteria", protocolRequired: true, finalSelectionRequired: true, status: "Missing", owner: "Unassigned", evidenceLink: null, versionDate: null, notes: "Requires IDH-wildtype confirmation testing protocol. Not drafted. Clinical scientist not yet assigned.", available: false, gateImpact: "Final site selection" },
  { assessmentDocumentId: "sen-doc-3", assessmentId: "asm-sentinel101", documentRequirementId: "req-s3", documentName: "Schedule of assessments (SoA)", protocolRequired: true, finalSelectionRequired: false, status: "Missing", owner: "Unassigned", evidenceLink: null, versionDate: null, notes: "Requires MRI frequency and biomarker sampling plan confirmation from medical director.", available: false, gateImpact: "Protocol feasibility" },
  { assessmentDocumentId: "sen-doc-4", assessmentId: "asm-sentinel101", documentRequirementId: "req-s4", documentName: "MRI imaging charter (RANO criteria)", protocolRequired: false, finalSelectionRequired: true, status: "Missing", owner: "Imaging vendor (TBC)", evidenceLink: null, versionDate: null, notes: "Imaging vendor not yet selected. RANO-LGG or RANO-HGG criteria to be confirmed by medical team.", available: false, gateImpact: "Final site selection" },
  { assessmentDocumentId: "sen-doc-5", assessmentId: "asm-sentinel101", documentRequirementId: "req-s5", documentName: "Rare disease patient recruitment strategy", protocolRequired: true, finalSelectionRequired: true, status: "Missing", owner: "Unassigned", evidenceLink: null, versionDate: null, notes: "GBM specialist recruitment strategy required given low incidence (~14,000 US/year, ~5% IDH-wildtype eligible).", available: false, gateImpact: "Final site selection" }
);

programItems.push(
  { programFeasibilityItemId: "sen-pg-1", assessmentId: "asm-sentinel101", checkName: "Indication landscape and unmet need", weight: 0.15, score: 4.2, confidenceLevel: "High", evidenceRequired: "GBM treatment landscape and FGFR3 target validation review", evidenceStatus: "Draft available", findingSummary: "GBM (IDH-wildtype) has a median OS of 14–16 months with standard of care. No approved targeted therapy exists for FGFR3-altered GBM (~15% of IDH-wildtype cases). CTF-7892 has shown BBB penetration in murine models and durable response in 4 of 8 dose-escalation patients. High unmet need; compelling scientific rationale.", riskLevel: "Low", blockerFlag: false, mitigationAction: null, owner: "Dr. Marcus Webb" },
  { programFeasibilityItemId: "sen-pg-2", assessmentId: "asm-sentinel101", checkName: "Patient epidemiology and pool sizing", weight: 0.25, score: 2.0, confidenceLevel: "Low", evidenceRequired: "GBM incidence data + FGFR3 mutation frequency estimates + site patient flow data", evidenceStatus: "Not started", findingSummary: "GBM incidence: ~14,500 US/year. IDH-wildtype: ~90% of GBM = ~13,000. FGFR3-altered: estimated 10–15% = 1,300–1,950 patients/year. 2nd/3rd line recurrent (trial eligible): ~40% = 520–780/year. Screen fail expected 45–50% (performance status, prior bevacizumab). Net eligible per year across 3 sites: estimated 60–90 patients. Target enrollment: 80 over 24 months. This is extremely tight — single-site dropouts or competing trials would be catastrophic. Evidence not yet gathered from sites.", riskLevel: "Critical", blockerFlag: false, mitigationAction: "Obtain confirmed patient flow data from Mayo Clinic and UCSF neuro-oncology programs before committing to 3-site plan. Model 4-site plan as contingency. Consider consortium approach with NCI-MATCH or Alliance for Clinical Trials in Oncology.", owner: "Dr. Marcus Webb" },
  { programFeasibilityItemId: "sen-pg-3", assessmentId: "asm-sentinel101", checkName: "Competitive trial landscape", weight: 0.20, score: 2.8, confidenceLevel: "Medium", evidenceRequired: "Active GBM recurrent trial scan at candidate sites", evidenceStatus: "Draft available", findingSummary: "Mayo Clinic has 2 active GBM recurrent trials (one NCI-sponsored IDH-wildtype basket study, one CAR-T Phase 1). UCSF has 3 active GBM trials including a direct FGFR-targeting competitor (different epitope). UKE Hamburg has 1 GBM trial but low enrollment to date. Competition is material given the very small eligible patient pool.", riskLevel: "High", blockerFlag: false, mitigationAction: "Confirm UCSF competing trial patient overlap. If >50% patient overlap with FGFR competitor, deprioritize UCSF and add Cleveland Clinic or Johns Hopkins.", owner: "Dr. Marcus Webb" },
  { programFeasibilityItemId: "sen-pg-4", assessmentId: "asm-sentinel101", checkName: "Portfolio timeline and budget fit", weight: 0.15, score: 3.0, confidenceLevel: "Medium", evidenceRequired: "Portfolio roadmap alignment + Phase 3 feasibility estimate + budget envelope", evidenceStatus: "Draft available", findingSummary: "SENTINEL-101 is a standalone Phase 2 without a committed Phase 3 pathway. Portfolio committee has requested proof-of-concept data before committing Phase 3 budget. Phase 2 budget approved at $28M. Timeline assumes 24-month enrollment, 12-month follow-up — data readout Q2 2029. Budget is lean for a 3-site rare disease trial; contingency site activation would require budget amendment.", riskLevel: "Medium", blockerFlag: false, mitigationAction: "Secure written commitment from portfolio committee on Phase 3 pathway trigger criteria before activating sites. Preserve 15% budget contingency.", owner: "Dr. Marcus Webb" },
  { programFeasibilityItemId: "sen-pg-5", assessmentId: "asm-sentinel101", checkName: "Patient diversity and access equity", weight: 0.25, score: 2.2, confidenceLevel: "Low", evidenceRequired: "Diversity plan + GBM patient demographic data at candidate sites", evidenceStatus: "Not started", findingSummary: "GBM disproportionately affects older white male populations and is strongly correlated with higher socioeconomic status (better access to MRI). Current 3-site plan: Mayo (rural MN, low diversity), UCSF (high Asian/Hispanic diversity), UKE (homogeneous European). No community neuro-oncology sites. GBM rare disease designation does not exempt from FDA diversity guidance. No diversity plan drafted.", riskLevel: "High", blockerFlag: false, mitigationAction: "Add 1 site with documented diversity reach in African-American or Hispanic GBM patients (e.g. MD Anderson CNS program, Jackson Memorial Miami). Draft rare-disease-appropriate diversity plan.", owner: "Dr. Amara Osei" }
);

capabilities.push(
  { capabilityAssessmentId: "sen-cap-1", assessmentId: "asm-sentinel101", siteId: "SEN-S001", crcSupport: "Dedicated", crcFte: 2.0, piAvailability: "High", pharmacyAvailable: true, storageCapability: "-80C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Expert", esourceReadiness: "Ready", remoteMonitoringReadiness: "Ready" },
  { capabilityAssessmentId: "sen-cap-2", assessmentId: "asm-sentinel101", siteId: "SEN-S002", crcSupport: "Shared", crcFte: 1.0, piAvailability: "Moderate", pharmacyAvailable: true, storageCapability: "-80C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Proficient", esourceReadiness: "Partial", remoteMonitoringReadiness: "Ready" },
  { capabilityAssessmentId: "sen-cap-3", assessmentId: "asm-sentinel101", siteId: "SEN-S003", crcSupport: "Shared", crcFte: 1.0, piAvailability: "Moderate", pharmacyAvailable: true, storageCapability: "-80C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Proficient", esourceReadiness: "Ready", remoteMonitoringReadiness: "Partial" }
);

performance.push(
  { performanceProfileId: "sen-perf-1", assessmentId: "asm-sentinel101", siteId: "SEN-S001", startupDays: 80, performanceScore: 4.6, startupReadinessScore: 4.5, qualityScore: 4.8, enrollmentScore: 4.2, notes: "Mayo Clinic Neuro-Oncology consistently enrolls ahead of schedule in rare CNS trials. Strong infrastructure for biomarker-selected trials." },
  { performanceProfileId: "sen-perf-2", assessmentId: "asm-sentinel101", siteId: "SEN-S002", startupDays: 95, performanceScore: 3.8, startupReadinessScore: 3.5, qualityScore: 4.0, enrollmentScore: 3.6, notes: "UCSF has strong GBM patient volume but active competitor trials present enrollment sharing risk. CRC support is lower than Mayo." },
  { performanceProfileId: "sen-perf-3", assessmentId: "asm-sentinel101", siteId: "SEN-S003", startupDays: 120, performanceScore: 3.2, startupReadinessScore: 3.0, qualityScore: 3.5, enrollmentScore: 2.8, notes: "UKE Hamburg GBM program is growing but patient volume is low (~30 recurrent GBM/year). German BfArM timeline historically 90–120 days for oncology trials. Added primarily for EU regulatory coverage." }
);

protocol.push(
  { protocolSiteAssessmentId: "sen-ps-1", assessmentId: "asm-sentinel101", siteId: "SEN-S001", estimatedTotalPatients: 420, estimatedEligiblePatients: 14, expectedScreeningsPerMonth: 1.2, expectedRandomizationsPerMonth: 0.7, expectedScreenFailureRate: 0.48, expectedDropoutRate: 0.20, competingTrialsCount: 2, referralNetworkStrength: "Strong", recruitmentPlanQuality: "Strong", siteInterestLevel: "High", patientEstimateConfidence: "Medium", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" },
  { protocolSiteAssessmentId: "sen-ps-2", assessmentId: "asm-sentinel101", siteId: "SEN-S002", estimatedTotalPatients: 380, estimatedEligiblePatients: 10, expectedScreeningsPerMonth: 1.0, expectedRandomizationsPerMonth: 0.5, expectedScreenFailureRate: 0.50, expectedDropoutRate: 0.22, competingTrialsCount: 3, referralNetworkStrength: "Strong", recruitmentPlanQuality: "Adequate", siteInterestLevel: "High", patientEstimateConfidence: "Low", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" },
  { protocolSiteAssessmentId: "sen-ps-3", assessmentId: "asm-sentinel101", siteId: "SEN-S003", estimatedTotalPatients: 180, estimatedEligiblePatients: 6, expectedScreeningsPerMonth: 0.6, expectedRandomizationsPerMonth: 0.3, expectedScreenFailureRate: 0.52, expectedDropoutRate: 0.25, competingTrialsCount: 1, referralNetworkStrength: "Partial", recruitmentPlanQuality: "Weak", siteInterestLevel: "Moderate", patientEstimateConfidence: "Low", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" }
);

evidence.push(
  { evidenceId: "sen-ev-1", assessmentId: "asm-sentinel101", entityType: "program", entityId: "sen-pg-1", evidenceType: "Phase 1 clinical data summary", evidenceSource: "CTF-7892 Phase 1 Dose Escalation — Interim data 8 patients: 4 PR, 2 SD, 2 PD. Safety: Grade 1-2 IRR in 3 patients.", evidenceLink: "sharepoint://clindev/SENTINEL-Ph1-interim-Apr2026.pdf", evidenceOwner: "Dr. Marcus Webb", evidenceVersionDate: "2026-04-01", confidenceLevel: "High", supportsCheck: "Indication landscape and unmet need", status: "Available" },
  { evidenceId: "sen-ev-2", assessmentId: "asm-sentinel101", entityType: "program", entityId: "sen-pg-2", evidenceType: "Epidemiology estimate", evidenceSource: "CBTRUS Statistical Report 2024 — GBM incidence and IDH subtype frequency; FGFR3 prevalence estimated from TCGA GBM cohort (n=591)", evidenceLink: "sharepoint://feasibility/SENTINEL-epi-model-v1.xlsx", evidenceOwner: "Dr. Marcus Webb", evidenceVersionDate: "2026-04-08", confidenceLevel: "Medium", supportsCheck: "Patient pool sizing", status: "Available" }
);

blockers.push(
  { blockerId: "sen-blk-1", assessmentId: "asm-sentinel101", entityType: "document", entityId: "sen-doc-2", blockerType: "Missing final-selection document", severity: "Critical", blockerReason: "Inclusion / exclusion criteria not drafted. No clinical scientist assigned. IDH-wildtype confirmation testing requirements not defined. Cannot assess site capability to perform confirmatory biomarker testing.", mitigationAction: "Assign clinical scientist by 2026-04-25. Use MGMT promoter + IDH testing SOP from Phase 1 as starting point. Medical director to review I/E criteria draft by 2026-05-10.", mitigationOwner: "Program Director", mitigationDueDate: "2026-05-10", mitigationStatus: "Open", reassessmentRequired: true, closedAt: null },
  { blockerId: "sen-blk-2", assessmentId: "asm-sentinel101", entityType: "document", entityId: "sen-doc-4", blockerType: "Missing final-selection document", severity: "Critical", blockerReason: "MRI imaging charter not available. RANO criteria (HGG vs LGG) not confirmed. Blocks assessment of site MRI capability fit and central vs local read decision.", mitigationAction: "Issue imaging vendor RFP by 2026-04-30. BioCore Imaging and IXICO shortlisted. Charter delivery target: 2026-05-20.", mitigationOwner: "Dr. Marcus Webb", mitigationDueDate: "2026-05-20", mitigationStatus: "Open", reassessmentRequired: true, closedAt: null },
  { blockerId: "sen-blk-3", assessmentId: "asm-sentinel101", entityType: "program", entityId: "sen-pg-2", blockerType: "Protocol fit", severity: "High", blockerReason: "Patient pool sizing evidence is not yet available from sites. UCSF and UKE Hamburg have not returned site questionnaires. Without confirmed patient flow data, enrollment projection confidence is Low — insufficient to support governance approval.", mitigationAction: "Send site questionnaires to UCSF and UKE Hamburg by 2026-04-20. Require responses by 2026-05-03. Escalate to medical director if response rate <100% by deadline.", mitigationOwner: "Dr. Marcus Webb", mitigationDueDate: "2026-05-03", mitigationStatus: "Open", reassessmentRequired: true, closedAt: null }
);

governance.push(
  { decisionId: "sen-gov-1", assessmentId: "asm-sentinel101", decisionFor: "Assessment intake", decisionType: "Intake", decisionStatus: "Approved", approvedBy: "Dr. Marcus Webb", decisionDate: "2026-04-05", decisionRationale: "Scope confirmed: Program + Protocol + Site. Rare disease designation confirmed. Assessment owner assigned. Target decision: 2026-06-01.", conditions: null },
  { decisionId: "sen-gov-2", assessmentId: "asm-sentinel101", decisionFor: "Program feasibility review", decisionType: "Program", decisionStatus: "Deferred", approvedBy: null, decisionDate: null, decisionRationale: "Program score 2.84 — below Conditional threshold (2.75 minimum). Patient pool evidence insufficient (Low confidence). Diversity plan not started. Deferred until: (1) site questionnaire responses received, (2) diversity plan drafted, (3) I/E criteria assigned.", conditions: "Resubmit for program review with patient evidence and diversity plan. No site selection allowed until program review passes." }
);

handoff.push(
  { handoffId: "sen-handoff-1", assessmentId: "asm-sentinel101", handoffTargetSystem: "Study Startup / CTMS", handoffPackageType: "Site selection package", handoffOwner: "Study Startup TBC", handoffStatus: "Not ready", handoffDate: null, ctmsUpdateStatus: null, etmfUpdateStatus: null, startupTrackerStatus: "Pending program review approval", notes: "Assessment in Draft. Handoff cannot proceed until program review passes and document gate clears. Estimated earliest: 2026-06-15." }
);

// ═══════════════════════════════════════════════════════════════════════════════
// HARMONY-301 — Rheumatoid Arthritis Phase 3 (Approved — showcase completed study)
// ═══════════════════════════════════════════════════════════════════════════════

sites.push(
  { siteId: "HAR-S001", sourceStudyId: "NCT00000003", facilityName: "Massachusetts General Hospital — Rheumatology", country: "US", city: "Boston, MA", siteType: "Academic", piName: "Dr. Sarah Walsh", piSpecialty: "Rheumatology / Clinical Immunology", preferredSiteFlag: true, priorSponsorExperience: true, diversityReach: "High", contactStatus: "Active" },
  { siteId: "HAR-S002", sourceStudyId: "NCT00000003", facilityName: "University Medical Center Utrecht — Rheumatology & Clinical Immunology", country: "NL", city: "Utrecht", siteType: "Academic", piName: "Dr. Jan van der Berg", piSpecialty: "Reumatologie", preferredSiteFlag: true, priorSponsorExperience: true, diversityReach: "Medium", contactStatus: "Active" },
  { siteId: "HAR-S003", sourceStudyId: "NCT00000003", facilityName: "Leeds Teaching Hospitals NHS Trust — Chapel Allerton", country: "GB", city: "Leeds", siteType: "Academic", piName: "Dr. Emma Thornton", piSpecialty: "Rheumatology", preferredSiteFlag: true, priorSponsorExperience: true, diversityReach: "Medium", contactStatus: "Active" },
  { siteId: "HAR-S004", sourceStudyId: "NCT00000003", facilityName: "Karolinska University Hospital — Rheumatology Unit", country: "SE", city: "Stockholm", siteType: "Academic", piName: "Dr. Anna Lindqvist", piSpecialty: "Reumatologi", preferredSiteFlag: false, priorSponsorExperience: true, diversityReach: "Low", contactStatus: "Active" }
);

documents.push(
  { assessmentDocumentId: "har-doc-1", assessmentId: "asm-harmony301", documentRequirementId: "req-h1", documentName: "Protocol v2.1 (Final)", protocolRequired: true, finalSelectionRequired: true, status: "Approved", owner: "Dr. Priya Nair", evidenceLink: "etmf://harmony301/CTF-RA-2310-protocol-v2.1", versionDate: "2025-12-20", notes: null, available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "har-doc-2", assessmentId: "asm-harmony301", documentRequirementId: "req-h2", documentName: "Inclusion / exclusion criteria (Final)", protocolRequired: true, finalSelectionRequired: true, status: "Approved", owner: "Dr. Priya Nair", evidenceLink: "etmf://harmony301/IEC-final-v2.1", versionDate: "2025-12-20", notes: "ACR/EULAR 2010 RA criteria; DAS28-CRP ≥3.2; inadequate MTX response confirmed.", available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "har-doc-3", assessmentId: "asm-harmony301", documentRequirementId: "req-h3", documentName: "Schedule of assessments (SoA) — Final", protocolRequired: true, finalSelectionRequired: true, status: "Approved", owner: "Dr. Priya Nair", evidenceLink: "etmf://harmony301/SoA-final-v2.1", versionDate: "2025-12-20", notes: "8 clinic visits over 24 weeks. DXA at baseline and week 24 only at sites with DXA capability.", available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "har-doc-4", assessmentId: "asm-harmony301", documentRequirementId: "req-h4", documentName: "Country recruitment strategy (US, NL, UK, SE)", protocolRequired: true, finalSelectionRequired: true, status: "Approved", owner: "Global Recruitment Team", evidenceLink: "etmf://harmony301/recruitment-strategy-v1.2", versionDate: "2026-01-05", notes: null, available: true, gateImpact: "Final site selection" },
  { assessmentDocumentId: "har-doc-5", assessmentId: "asm-harmony301", documentRequirementId: "req-h5", documentName: "Imaging charter (plain radiography and MRI joints)", protocolRequired: false, finalSelectionRequired: false, status: "Not applicable", owner: "N/A", evidenceLink: null, versionDate: null, notes: "No central imaging required. Local X-ray per standard of care only.", available: true, gateImpact: "Reference only" }
);

programItems.push(
  { programFeasibilityItemId: "har-pg-1", assessmentId: "asm-harmony301", checkName: "Indication landscape and unmet need", weight: 0.15, score: 4.5, confidenceLevel: "High", evidenceRequired: "RA landscape review and JAK1 competitive positioning", evidenceStatus: "Approved", findingSummary: "RA affects ~1.5M US patients, ~2% of adults globally. MTX-inadequate responder segment (~500k US): large addressable population. CTF-5519 (selective JAK1) offers improved safety profile vs non-selective JAKi — advantageous positioning post-FDA boxed warning on tofacitinib. Regulatory precedent strong (upadacitinib, filgotinib).", riskLevel: "Low", blockerFlag: false, mitigationAction: null, owner: "Dr. Priya Nair" },
  { programFeasibilityItemId: "har-pg-2", assessmentId: "asm-harmony301", checkName: "Country and region operability", weight: 0.15, score: 4.3, confidenceLevel: "High", evidenceRequired: "Country matrix", evidenceStatus: "Approved", findingSummary: "US, NL, UK, SE all high-performing regulatory environments. FDA IND active. EMA CTA filed. MHRA CTA separate filing (post-Brexit) — approved in 45 days. MPA (Sweden) approved in 60 days. All 4 countries operational within 90 days of first patient.", riskLevel: "Low", blockerFlag: false, mitigationAction: null, owner: "Dr. Priya Nair" },
  { programFeasibilityItemId: "har-pg-3", assessmentId: "asm-harmony301", checkName: "Patient epidemiology and pool sizing", weight: 0.20, score: 4.2, confidenceLevel: "High", evidenceRequired: "RA epidemiology review + site questionnaire responses", evidenceStatus: "Approved", findingSummary: "All 4 sites have large established RA patient populations with active registry data. MGH rheumatology follows >3,200 active RA patients. UMCU is the reference centre for RA in the Netherlands (~2,800 patients). Leeds Chapel Allerton: ~2,500 RA patients in active care. Karolinska: ~1,800 RA patients. Estimated 12,300 patients across 4 sites; ~18% meet eligibility criteria = ~2,214 eligible. Target: 480 randomised. Well within capacity.", riskLevel: "Low", blockerFlag: false, mitigationAction: null, owner: "Dr. Yuki Tanaka" },
  { programFeasibilityItemId: "har-pg-4", assessmentId: "asm-harmony301", checkName: "Competitive trial landscape", weight: 0.15, score: 3.8, confidenceLevel: "High", evidenceRequired: "Active RA JAKi/biologic trial scan", evidenceStatus: "Approved", findingSummary: "Moderate competition from ongoing JAKi and IL-6 trials. MGH has 2 active RA trials but site has sufficient patient volume to absorb. UMCU has 1 competing trial (ongoing IL-17A). Leeds has no direct competing RA trials. Karolinska has 1 competing biologic trial. Competition assessed as manageable given patient pool depth.", riskLevel: "Medium", blockerFlag: false, mitigationAction: "Monitor competing trial enrollment pace at UMCU — escalate if enrollment falls below 70% of target.", owner: "Dr. Priya Nair" },
  { programFeasibilityItemId: "har-pg-5", assessmentId: "asm-harmony301", checkName: "Portfolio timeline and budget fit", weight: 0.15, score: 4.4, confidenceLevel: "High", evidenceRequired: "Phase 3 budget and portfolio gate review", evidenceStatus: "Approved", findingSummary: "HARMONY-301 is the pivotal trial for CTF-5519 NDA submission. Budget $89M approved. 18-month enrollment target achieved in 16 months. Data readout Q3 2026 (ahead of schedule). Portfolio gate for NDA filing on track.", riskLevel: "Low", blockerFlag: false, mitigationAction: null, owner: "Rachel Kim, Finance" },
  { programFeasibilityItemId: "har-pg-6", assessmentId: "asm-harmony301", checkName: "CRO and operating model readiness", weight: 0.10, score: 4.6, confidenceLevel: "High", evidenceRequired: "CRO performance review", evidenceStatus: "Approved", findingSummary: "Parexel selected as CRO. Excellent performance throughout — 99.1% protocol compliance. Remote monitoring implemented successfully from day 1. All SLA metrics met or exceeded.", riskLevel: "Low", blockerFlag: false, mitigationAction: null, owner: "Operations Lead, Parexel" },
  { programFeasibilityItemId: "har-pg-7", assessmentId: "asm-harmony301", checkName: "Patient diversity and access equity", weight: 0.10, score: 3.7, confidenceLevel: "Medium", evidenceRequired: "Diversity enrollment report", evidenceStatus: "Approved", findingSummary: "Diversity targets partially achieved. African-American enrollment: 8% (target 10%). Hispanic enrollment: 6% (target 8%). MGH community outreach program recruited 42 diverse patients. Leeds added 1 community clinic as satellite — added 18 diverse patients. Improvement areas identified for next programme.", riskLevel: "Medium", blockerFlag: false, mitigationAction: "Incorporate diversity lessons learned into HARMONY-302 protocol.", owner: "Dr. Amara Osei" }
);

capabilities.push(
  { capabilityAssessmentId: "har-cap-1", assessmentId: "asm-harmony301", siteId: "HAR-S001", crcSupport: "Dedicated", crcFte: 3.0, piAvailability: "High", pharmacyAvailable: true, storageCapability: "-20C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Expert", esourceReadiness: "Ready", remoteMonitoringReadiness: "Ready" },
  { capabilityAssessmentId: "har-cap-2", assessmentId: "asm-harmony301", siteId: "HAR-S002", crcSupport: "Dedicated", crcFte: 2.0, piAvailability: "High", pharmacyAvailable: true, storageCapability: "-20C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Expert", esourceReadiness: "Ready", remoteMonitoringReadiness: "Ready" },
  { capabilityAssessmentId: "har-cap-3", assessmentId: "asm-harmony301", siteId: "HAR-S003", crcSupport: "Dedicated", crcFte: 2.0, piAvailability: "High", pharmacyAvailable: true, storageCapability: "-20C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Expert", esourceReadiness: "Ready", remoteMonitoringReadiness: "Ready" },
  { capabilityAssessmentId: "har-cap-4", assessmentId: "asm-harmony301", siteId: "HAR-S004", crcSupport: "Dedicated", crcFte: 1.5, piAvailability: "High", pharmacyAvailable: true, storageCapability: "-20C", centrifugeAvailable: true, sampleProcessingAvailable: true, imagingAvailable: "On-site", centralLabShippingAvailable: true, edcExperience: "Proficient", esourceReadiness: "Ready", remoteMonitoringReadiness: "Ready" }
);

performance.push(
  { performanceProfileId: "har-perf-1", assessmentId: "asm-harmony301", siteId: "HAR-S001", startupDays: 62, performanceScore: 4.9, startupReadinessScore: 5.0, qualityScore: 4.9, enrollmentScore: 4.8, notes: "Lead site. Enrolled 138/120 planned patients (115% of target). Zero critical protocol deviations." },
  { performanceProfileId: "har-perf-2", assessmentId: "asm-harmony301", siteId: "HAR-S002", startupDays: 70, performanceScore: 4.7, startupReadinessScore: 4.8, qualityScore: 4.8, enrollmentScore: 4.6, notes: "Enrolled 125/120 planned. Excellent data quality. UMCU is now a preferred site for future RA programs." },
  { performanceProfileId: "har-perf-3", assessmentId: "asm-harmony301", siteId: "HAR-S003", startupDays: 78, performanceScore: 4.5, startupReadinessScore: 4.5, qualityScore: 4.6, enrollmentScore: 4.4, notes: "Enrolled 118/120 (98%). Added community satellite — 18 diversity patients. Slightly slower than US sites due to NHS pharmacy processes." },
  { performanceProfileId: "har-perf-4", assessmentId: "asm-harmony301", siteId: "HAR-S004", startupDays: 85, performanceScore: 4.2, startupReadinessScore: 4.2, qualityScore: 4.4, enrollmentScore: 4.0, notes: "Enrolled 102/120. Slightly below quota. Patient retention excellent (4% dropout vs 10% assumed). Good regulatory liaison with MPA." }
);

protocol.push(
  { protocolSiteAssessmentId: "har-ps-1", assessmentId: "asm-harmony301", siteId: "HAR-S001", estimatedTotalPatients: 3200, estimatedEligiblePatients: 580, expectedScreeningsPerMonth: 6.5, expectedRandomizationsPerMonth: 5.2, expectedScreenFailureRate: 0.20, expectedDropoutRate: 0.04, competingTrialsCount: 2, referralNetworkStrength: "Strong", recruitmentPlanQuality: "Strong", siteInterestLevel: "High", patientEstimateConfidence: "High", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" },
  { protocolSiteAssessmentId: "har-ps-2", assessmentId: "asm-harmony301", siteId: "HAR-S002", estimatedTotalPatients: 2800, estimatedEligiblePatients: 495, expectedScreeningsPerMonth: 5.8, expectedRandomizationsPerMonth: 4.6, expectedScreenFailureRate: 0.21, expectedDropoutRate: 0.05, competingTrialsCount: 1, referralNetworkStrength: "Strong", recruitmentPlanQuality: "Strong", siteInterestLevel: "High", patientEstimateConfidence: "High", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" },
  { protocolSiteAssessmentId: "har-ps-3", assessmentId: "asm-harmony301", siteId: "HAR-S003", estimatedTotalPatients: 2500, estimatedEligiblePatients: 440, expectedScreeningsPerMonth: 5.2, expectedRandomizationsPerMonth: 4.0, expectedScreenFailureRate: 0.23, expectedDropoutRate: 0.06, competingTrialsCount: 0, referralNetworkStrength: "Strong", recruitmentPlanQuality: "Strong", siteInterestLevel: "High", patientEstimateConfidence: "High", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" },
  { protocolSiteAssessmentId: "har-ps-4", assessmentId: "asm-harmony301", siteId: "HAR-S004", estimatedTotalPatients: 1800, estimatedEligiblePatients: 310, expectedScreeningsPerMonth: 4.0, expectedRandomizationsPerMonth: 3.0, expectedScreenFailureRate: 0.25, expectedDropoutRate: 0.04, competingTrialsCount: 1, referralNetworkStrength: "Strong", recruitmentPlanQuality: "Adequate", siteInterestLevel: "High", patientEstimateConfidence: "High", procedureFit: "Full", labFit: "Full", pharmacyFit: "Full", imagingFit: "Full" }
);

evidence.push(
  { evidenceId: "har-ev-1", assessmentId: "asm-harmony301", entityType: "program", entityId: "har-pg-1", evidenceType: "Landscape review", evidenceSource: "RA JAK inhibitor landscape — Medical Affairs Report Q4 2025. Includes FDA boxed warning analysis and CTF-5519 differentiation data.", evidenceLink: "sharepoint://medical-affairs/RA-JAK-landscape-Q4-2025.pdf", evidenceOwner: "Dr. Priya Nair", evidenceVersionDate: "2025-11-28", confidenceLevel: "High", supportsCheck: "Indication landscape and unmet need", status: "Available" },
  { evidenceId: "har-ev-2", assessmentId: "asm-harmony301", entityType: "program", entityId: "har-pg-3", evidenceType: "Site questionnaire responses (all 4 sites)", evidenceSource: "ClinSpace Feasibility Portal — all 4 sites responded within 5 days. MGH, UMCU, Leeds, Karolinska confirmed patient pool sizes from live EMR queries.", evidenceLink: "portal://feasibility/HARMONY-site-questionnaires", evidenceOwner: "Dr. Priya Nair", evidenceVersionDate: "2025-12-15", confidenceLevel: "High", supportsCheck: "Patient pool sizing", status: "Available" },
  { evidenceId: "har-ev-3", assessmentId: "asm-harmony301", entityType: "program", entityId: "har-pg-7", evidenceType: "Diversity enrollment report (final)", evidenceSource: "CRO Parexel Final Enrollment Report — racial/ethnic breakdown per site. African-American 8%, Hispanic 6%, Asian 4%, White 79%, Other 3%.", evidenceLink: "sharepoint://clinops/HARMONY-diversity-report-final.pdf", evidenceOwner: "Dr. Amara Osei", evidenceVersionDate: "2026-01-10", confidenceLevel: "High", supportsCheck: "Patient diversity and access equity", status: "Available" },
  { evidenceId: "har-ev-4", assessmentId: "asm-harmony301", entityType: "site", entityId: "HAR-S001", evidenceType: "Enrollment performance report", evidenceSource: "Parexel CTMS enrollment tracker — MGH enrolled 138 patients in 14 months (target: 120 in 18 months).", evidenceLink: "ctms://harmony301/enrollment-tracker-final", evidenceOwner: "Parexel Account Manager", evidenceVersionDate: "2026-01-12", confidenceLevel: "High", supportsCheck: "Site enrollment performance", status: "Available" }
);

blockers.push(
  // All resolved — this is an approved, completed assessment
  { blockerId: "har-blk-1", assessmentId: "asm-harmony301", entityType: "document", entityId: "har-doc-4", blockerType: "Missing final-selection document", severity: "Critical", blockerReason: "Country recruitment strategy for Sweden initially missing — Karolinska had not confirmed referral network agreements.", mitigationAction: "Karolinska country lead confirmed MPA referral agreements and submitted strategy on 2025-12-28.", mitigationOwner: "Dr. Anna Lindqvist", mitigationDueDate: "2026-01-05", mitigationStatus: "Closed", reassessmentRequired: false, closedAt: "2025-12-28T00:00:00.000Z" },
  { blockerId: "har-blk-2", assessmentId: "asm-harmony301", entityType: "site", entityId: "HAR-S004", blockerType: "Capability", severity: "Medium", blockerReason: "Karolinska initially had only 1.0 CRC FTE, insufficient for 120-patient enrollment target at this site.", mitigationAction: "Karolinska added 0.5 FTE CRC shared from adjacent rheumatology study. Confirmed sufficient capacity.", mitigationOwner: "Dr. Anna Lindqvist", mitigationDueDate: "2026-01-10", mitigationStatus: "Closed", reassessmentRequired: false, closedAt: "2026-01-08T00:00:00.000Z" }
);

governance.push(
  { decisionId: "har-gov-1", assessmentId: "asm-harmony301", decisionFor: "Assessment intake", decisionType: "Intake", decisionStatus: "Approved", approvedBy: "Dr. Priya Nair", decisionDate: "2025-12-02", decisionRationale: "Scope confirmed. Protocol v2.1 ready. All 4 sites pre-identified from HARMONY-201 Phase 2 experience. Target decision: 2026-01-15.", conditions: null },
  { decisionId: "har-gov-2", assessmentId: "asm-harmony301", decisionFor: "Program feasibility review", decisionType: "Program", decisionStatus: "Approved", approvedBy: "VP Clinical Development", decisionDate: "2025-12-15", decisionRationale: "Program score 4.21 — exceeds 3.5 threshold (Yes). Indication, epidemiology, and operating model all strong. Diversity score is moderate — accepted with action plan for HARMONY-302.", conditions: "Diversity Action Plan to be incorporated into HARMONY-302 protocol design." },
  { decisionId: "har-gov-3", assessmentId: "asm-harmony301", decisionFor: "Site selection", decisionType: "Site selection", decisionStatus: "Approved", approvedBy: "Clinical Development Committee", decisionDate: "2026-01-15", decisionRationale: "All 4 sites approved. Document gate passed. MGH, UMCU, Leeds as preferred sites. Karolinska as additional site with 120-patient quota. All capability blockers resolved. Startup packages issued.", conditions: null }
);

handoff.push(
  { handoffId: "har-handoff-1", assessmentId: "asm-harmony301", handoffTargetSystem: "CTMS (Medidata Rave)", handoffPackageType: "Site selection + startup package", handoffOwner: "Tom Flanagan, Study Startup Lead", handoffStatus: "Accepted", handoffDate: "2026-01-17", ctmsUpdateStatus: "Updated", etmfUpdateStatus: "Updated", startupTrackerStatus: "Active", notes: "All 4 sites activated in CTMS. IRB approvals received: MGH (day 35), UMCU (day 42), Leeds (day 51), Karolinska (day 58)." },
  { handoffId: "har-handoff-2", assessmentId: "asm-harmony301", handoffTargetSystem: "eTMF (Veeva Vault)", handoffPackageType: "Regulatory file package", handoffOwner: "Laura Simmons, Regulatory Affairs", handoffStatus: "Accepted", handoffDate: "2026-01-18", ctmsUpdateStatus: "Updated", etmfUpdateStatus: "Updated", startupTrackerStatus: "Active", notes: "All essential documents filed. Country regulatory approvals: FDA IND, EMA CTA (NL), MHRA CTA (UK), MPA CTA (SE) — all active." },
  { handoffId: "har-handoff-3", assessmentId: "asm-harmony301", handoffTargetSystem: "Study Startup / SSU tracker", handoffPackageType: "Site activation package", handoffOwner: "SSU Coordinator", handoffStatus: "Closed / not applicable", handoffDate: "2026-02-01", ctmsUpdateStatus: "Updated", etmfUpdateStatus: "Updated", startupTrackerStatus: "Active", notes: "All sites activated. First patient enrolled 2026-02-10. Enrollment complete 2026-06-14 (2 months ahead of plan)." }
);

// ─── EXPORTS ──────────────────────────────────────────────────────────────────

export function getMockAssessment(sourceStudyId: string) {
  return assessments.find((a) => a.sourceStudyId === sourceStudyId) ?? null;
}
export function getMockDocuments(assessmentId: string) {
  return documents.filter((d) => d.assessmentId === assessmentId);
}
export function getMockProgramItems(assessmentId: string) {
  return programItems.filter((p) => p.assessmentId === assessmentId);
}
export function getMockSites(sourceStudyId: string) {
  return sites.filter((s) => s.sourceStudyId === sourceStudyId);
}
export function getMockCapabilities(assessmentId: string) {
  return capabilities.filter((c) => c.assessmentId === assessmentId);
}
export function getMockPerformance(assessmentId: string) {
  return performance.filter((p) => p.assessmentId === assessmentId);
}
export function getMockProtocolAssessments(assessmentId: string) {
  return protocol.filter((p) => p.assessmentId === assessmentId);
}
export function getMockEvidence(assessmentId: string) {
  return evidence.filter((e) => e.assessmentId === assessmentId);
}
export function getMockBlockers(assessmentId: string) {
  return blockers.filter((b) => b.assessmentId === assessmentId);
}
export function getMockGovernance(assessmentId: string) {
  return governance.filter((g) => g.assessmentId === assessmentId);
}
export function getMockHandoff(assessmentId: string) {
  return handoff.filter((h) => h.assessmentId === assessmentId);
}
