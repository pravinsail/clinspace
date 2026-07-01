import "server-only";

import { query } from "@/lib/db";
import type { IssueSummary, NormalizationIssue } from "@/lib/data-quality";

const MART_SCHEMA = process.env.DBT_MART_SCHEMA ?? "marts";

type IssueRow = {
  issue_id: string;
  entity_type: "study" | "study_site";
  source_system: string;
  source_record_id: string;
  field_name: string;
  issue_code: string;
  issue_detail: string;
  severity: "warning" | "error";
  detected_at: string | Date;
};

type SummaryRow = {
  source_system: string;
  entity_type: "study" | "study_site";
  severity: "warning" | "error";
  issue_code: string;
  issue_count: number | string;
};

const ISSUE_QUERY = `
  select
    issue_id,
    entity_type,
    source_system,
    source_record_id,
    field_name,
    issue_code,
    issue_detail,
    severity,
    detected_at
  from ${MART_SCHEMA}.normalization_issues
  order by
    case severity when 'error' then 0 else 1 end,
    detected_at desc
  limit 50
`;

const SUMMARY_QUERY = `
  select
    source_system,
    entity_type,
    severity,
    issue_code,
    issue_count
  from ${MART_SCHEMA}.issue_summary
  order by issue_count desc, source_system, entity_type, issue_code
`;

function toIssue(row: IssueRow): NormalizationIssue {
  return {
    issueId: row.issue_id,
    entityType: row.entity_type,
    sourceSystem: row.source_system,
    sourceRecordId: row.source_record_id,
    fieldName: row.field_name,
    issueCode: row.issue_code,
    issueDetail: row.issue_detail,
    severity: row.severity,
    detectedAt: new Date(row.detected_at).toISOString()
  };
}

function toSummary(row: SummaryRow): IssueSummary {
  return {
    sourceSystem: row.source_system,
    entityType: row.entity_type,
    severity: row.severity,
    issueCode: row.issue_code,
    issueCount: Number(row.issue_count)
  };
}

export async function fetchNormalizationIssues() {
  const result = await query<IssueRow>(ISSUE_QUERY);
  return result.rows.map(toIssue);
}

export async function fetchIssueSummary() {
  const result = await query<SummaryRow>(SUMMARY_QUERY);
  return result.rows.map(toSummary);
}
