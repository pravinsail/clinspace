import {
  getIssueCounts,
  mockIssues,
  mockSummary,
  type IssueSummary,
  type NormalizationIssue
} from "@/lib/data-quality";
import { isDatabaseConfigured } from "@/lib/db";
import { fetchIssueSummary, fetchNormalizationIssues } from "@/lib/data-quality-queries";

export type DataQualitySnapshot = {
  issues: NormalizationIssue[];
  summary: IssueSummary[];
  counts: ReturnType<typeof getIssueCounts>;
  source: "mock" | "database";
};

export async function getDataQualitySnapshot(): Promise<DataQualitySnapshot> {
  if (isDatabaseConfigured()) {
    try {
      const [summary, issues] = await Promise.all([
        fetchIssueSummary(),
        fetchNormalizationIssues()
      ]);

      return {
        issues,
        summary,
        counts: getIssueCounts(summary),
        source: "database"
      };
    } catch (error) {
      console.error("Failed to load data quality snapshot from database.", error);
    }
  }

  const summary = mockSummary;
  const issues = mockIssues;

  return {
    issues,
    summary,
    counts: getIssueCounts(summary),
    source: "mock"
  };
}
