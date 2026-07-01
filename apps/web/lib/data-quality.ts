export type IssueSeverity = "warning" | "error";

export type NormalizationIssue = {
  issueId: string;
  entityType: "study" | "study_site";
  sourceSystem: string;
  sourceRecordId: string;
  fieldName: string;
  issueCode: string;
  issueDetail: string;
  severity: IssueSeverity;
  detectedAt: string;
};

export type IssueSummary = {
  sourceSystem: string;
  entityType: "study" | "study_site";
  severity: IssueSeverity;
  issueCode: string;
  issueCount: number;
};

const detectedAt = "2026-04-17T15:30:00Z";

export const mockIssues: NormalizationIssue[] = [
  {
    issueId: "issue-001",
    entityType: "study_site",
    sourceSystem: "clinicaltrials_gov",
    sourceRecordId: "NCT00000001|Hospital Clinic Barcelona",
    fieldName: "country_code",
    issueCode: "unmapped_country",
    issueDetail: "Country name could not be mapped to a reference country code.",
    severity: "warning",
    detectedAt
  },
  {
    issueId: "issue-002",
    entityType: "study",
    sourceSystem: "clinicaltrials_gov",
    sourceRecordId: "NCT00000009",
    fieldName: "overall_status",
    issueCode: "unknown_status_mapping",
    issueDetail: "Study status did not map to a standardized value.",
    severity: "warning",
    detectedAt
  },
  {
    issueId: "issue-003",
    entityType: "study",
    sourceSystem: "clinicaltrials_gov",
    sourceRecordId: "raw_payload_without_nct",
    fieldName: "nct_id",
    issueCode: "missing_identifier",
    issueDetail: "Study record is missing nct_id.",
    severity: "error",
    detectedAt
  }
];

export const mockSummary: IssueSummary[] = [
  {
    sourceSystem: "clinicaltrials_gov",
    entityType: "study_site",
    severity: "warning",
    issueCode: "unmapped_country",
    issueCount: 1
  },
  {
    sourceSystem: "clinicaltrials_gov",
    entityType: "study",
    severity: "warning",
    issueCode: "unknown_status_mapping",
    issueCount: 1
  },
  {
    sourceSystem: "clinicaltrials_gov",
    entityType: "study",
    severity: "error",
    issueCode: "missing_identifier",
    issueCount: 1
  }
];

export function getIssueCounts(summary: IssueSummary[]) {
  return summary.reduce(
    (acc, item) => {
      acc.total += item.issueCount;
      acc[item.severity] += item.issueCount;
      return acc;
    },
    { total: 0, warning: 0, error: 0 }
  );
}
