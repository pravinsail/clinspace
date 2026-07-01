export type StudyStatus = "active" | "completed" | "stopped" | "unknown" | string;

export type StudyOverview = {
  sourceStudyId: string;
  nctId: string | null;
  briefTitle: string | null;
  officialTitle: string | null;
  studyType: string | null;
  phaseStandardized: string | null;
  statusStandardized: StudyStatus | null;
  sponsorName: string | null;
  sponsorClass: string | null;
  enrollmentTarget: number | null;
  protocolComplexityScore: number | null;
  siteCount: number;
  countryCount: number;
};

export type StudySite = {
  sourceStudyId: string;
  nctId: string | null;
  facilityName: string | null;
  city: string | null;
  stateRegion: string | null;
  postalCode: string | null;
  countryName: string | null;
  countryCode: string | null;
  siteStatus: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type StudyDetail = {
  study: StudyOverview;
  sites: StudySite[];
};

export const mockStudyOverview: StudyOverview[] = [
  {
    sourceStudyId: "NCT00000001",
    nctId: "NCT00000001",
    briefTitle: "SENTINEL-101: CTF-7892 in Recurrent Glioblastoma (IDH-Wildtype)",
    officialTitle: "SENTINEL-101: A Phase 2, Open-Label, Single-Arm Study of CTF-7892 (Anti-FGFR3 Monoclonal Antibody) in Adults with Recurrent Glioblastoma Multiforme with IDH-Wildtype Mutations After Failure of Temozolomide",
    studyType: "interventional",
    phaseStandardized: "phase_2",
    statusStandardized: "active",
    sponsorName: "ClinSpace Therapeutics",
    sponsorClass: "INDUSTRY",
    enrollmentTarget: 80,
    protocolComplexityScore: 4.6,
    siteCount: 3,
    countryCount: 2
  },
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    briefTitle: "AURORA-201: CTF-2241 in 3rd-Line EGFR-Mutant NSCLC",
    officialTitle: "AURORA-201: A Phase 2, Randomized, Double-Blind, Placebo-Controlled Study of CTF-2241 (Anti-PD-L1 / VEGFR2 Bispecific Antibody) versus Docetaxel in Adults with Previously Treated EGFR-Mutant Non-Small Cell Lung Cancer",
    studyType: "interventional",
    phaseStandardized: "phase_2",
    statusStandardized: "active",
    sponsorName: "ClinSpace Therapeutics",
    sponsorClass: "INDUSTRY",
    enrollmentTarget: 240,
    protocolComplexityScore: 4.2,
    siteCount: 6,
    countryCount: 4
  },
  {
    sourceStudyId: "NCT00000003",
    nctId: "NCT00000003",
    briefTitle: "HARMONY-301: CTF-5519 (JAK1 inhibitor) in Moderate-to-Severe RA",
    officialTitle: "HARMONY-301: A Phase 3, Randomized, Double-Blind, Placebo-Controlled Study of CTF-5519 (Selective JAK1 Inhibitor) in Adults with Moderate-to-Severe Rheumatoid Arthritis with Inadequate Response to Methotrexate",
    studyType: "interventional",
    phaseStandardized: "phase_3",
    statusStandardized: "completed",
    sponsorName: "ClinSpace Biologics",
    sponsorClass: "INDUSTRY",
    enrollmentTarget: 480,
    protocolComplexityScore: 3.4,
    siteCount: 4,
    countryCount: 4
  }
];

export const mockStudySites: StudySite[] = [
  // NCT00000001 — SENTINEL-101 (GBM)
  {
    sourceStudyId: "NCT00000001",
    nctId: "NCT00000001",
    facilityName: "Mayo Clinic — Neuro-Oncology Program",
    city: "Rochester",
    stateRegion: "Minnesota",
    postalCode: "55905",
    countryName: "United States",
    countryCode: "US",
    siteStatus: "active",
    latitude: 44.0224,
    longitude: -92.4667
  },
  {
    sourceStudyId: "NCT00000001",
    nctId: "NCT00000001",
    facilityName: "UCSF Medical Center — Neuro-Oncology",
    city: "San Francisco",
    stateRegion: "California",
    postalCode: "94143",
    countryName: "United States",
    countryCode: "US",
    siteStatus: "active",
    latitude: 37.7631,
    longitude: -122.4584
  },
  {
    sourceStudyId: "NCT00000001",
    nctId: "NCT00000001",
    facilityName: "University Medical Center Hamburg-Eppendorf",
    city: "Hamburg",
    stateRegion: "Hamburg",
    postalCode: "20246",
    countryName: "Germany",
    countryCode: "DE",
    siteStatus: "active",
    latitude: 53.5894,
    longitude: 9.9733
  },
  // NCT00000002 — AURORA-201 (NSCLC)
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    facilityName: "MD Anderson Cancer Center",
    city: "Houston",
    stateRegion: "Texas",
    postalCode: "77030",
    countryName: "United States",
    countryCode: "US",
    siteStatus: "active",
    latitude: 29.7068,
    longitude: -95.3973
  },
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    facilityName: "Memorial Sloan Kettering Cancer Center",
    city: "New York",
    stateRegion: "New York",
    postalCode: "10065",
    countryName: "United States",
    countryCode: "US",
    siteStatus: "active",
    latitude: 40.7645,
    longitude: -73.9565
  },
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    facilityName: "The Christie NHS Foundation Trust",
    city: "Manchester",
    stateRegion: "England",
    postalCode: "M20 4BX",
    countryName: "United Kingdom",
    countryCode: "GB",
    siteStatus: "active",
    latitude: 53.4275,
    longitude: -2.2276
  },
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    facilityName: "Hospital Universitario La Paz — Oncología",
    city: "Madrid",
    stateRegion: "Community of Madrid",
    postalCode: "28046",
    countryName: "Spain",
    countryCode: "ES",
    siteStatus: "active",
    latitude: 40.4762,
    longitude: -3.6882
  },
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    facilityName: "Charité — Universitätsmedizin Berlin, Department of Thoracic Oncology",
    city: "Berlin",
    stateRegion: "Berlin",
    postalCode: "10117",
    countryName: "Germany",
    countryCode: "DE",
    siteStatus: "active",
    latitude: 52.5244,
    longitude: 13.3778
  },
  {
    sourceStudyId: "NCT00000002",
    nctId: "NCT00000002",
    facilityName: "Gustave Roussy Cancer Campus",
    city: "Villejuif",
    stateRegion: "Île-de-France",
    postalCode: "94805",
    countryName: "France",
    countryCode: "FR",
    siteStatus: "active",
    latitude: 48.7942,
    longitude: 2.3567
  },
  // NCT00000003 — HARMONY-301 (RA)
  {
    sourceStudyId: "NCT00000003",
    nctId: "NCT00000003",
    facilityName: "Massachusetts General Hospital — Rheumatology",
    city: "Boston",
    stateRegion: "Massachusetts",
    postalCode: "02114",
    countryName: "United States",
    countryCode: "US",
    siteStatus: "completed",
    latitude: 42.3626,
    longitude: -71.0686
  },
  {
    sourceStudyId: "NCT00000003",
    nctId: "NCT00000003",
    facilityName: "University Medical Center Utrecht — Rheumatology & Clinical Immunology",
    city: "Utrecht",
    stateRegion: "Utrecht",
    postalCode: "3584 CX",
    countryName: "Netherlands",
    countryCode: "NL",
    siteStatus: "completed",
    latitude: 52.085,
    longitude: 5.1768
  },
  {
    sourceStudyId: "NCT00000003",
    nctId: "NCT00000003",
    facilityName: "Leeds Teaching Hospitals NHS Trust — Chapel Allerton Hospital",
    city: "Leeds",
    stateRegion: "England",
    postalCode: "LS7 4SA",
    countryName: "United Kingdom",
    countryCode: "GB",
    siteStatus: "completed",
    latitude: 53.8208,
    longitude: -1.5246
  },
  {
    sourceStudyId: "NCT00000003",
    nctId: "NCT00000003",
    facilityName: "Karolinska University Hospital — Rheumatology Unit",
    city: "Stockholm",
    stateRegion: "Stockholm County",
    postalCode: "171 76",
    countryName: "Sweden",
    countryCode: "SE",
    siteStatus: "completed",
    latitude: 59.3376,
    longitude: 18.0321
  }
];
