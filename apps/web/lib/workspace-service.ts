import { isDatabaseConfigured } from "@/lib/db";
import { getStudyDetailSnapshot } from "@/lib/study-service";
import {
  fetchLatestWorkspaceAssumption,
  fetchLatestWorkspaceAssumptionByScenario,
  importWorkspaceExtensions,
  insertWorkspaceAssumption
} from "@/lib/workspace-queries";
import {
  defaultWorkspaceAssumption,
  type StudyWorkspaceAssumption,
  type WorkspaceCustomAttribute,
  type WorkspaceCustomCheck
} from "@/lib/workspace";

export async function getWorkspaceSnapshot(sourceStudyId: string) {
  const studyDetail = await getStudyDetailSnapshot(sourceStudyId);
  if (!studyDetail) {
    return null;
  }

  if (isDatabaseConfigured()) {
    try {
      const existing = await fetchLatestWorkspaceAssumption(sourceStudyId);
      if (existing) {
        return {
          study: studyDetail.study,
          workspace: existing,
          source: "database" as const
        };
      }
    } catch (error) {
      console.error("Failed to load workspace assumptions from database.", error);
    }
  }

  const countrySeed = Array.from(
    new Set(studyDetail.sites.map((site) => site.countryCode ?? site.countryName).filter(Boolean))
  ) as string[];

  return {
    study: studyDetail.study,
    workspace: defaultWorkspaceAssumption(sourceStudyId, countrySeed),
    source: "mock" as const
  };
}

export async function saveWorkspaceAssumption(input: StudyWorkspaceAssumption) {
  if (!isDatabaseConfigured()) {
    return input;
  }

  return insertWorkspaceAssumption(input);
}

export async function importWorkspaceExtensionRows(input: {
  sourceStudyId: string;
  scenarioName: string;
  mode: "append" | "replace";
  attributes: WorkspaceCustomAttribute[];
  checks: WorkspaceCustomCheck[];
  sourceLabel?: string | null;
}) {
  if (!isDatabaseConfigured()) {
    return {
      source: "mock" as const,
      importedAttributes: input.attributes.length,
      importedChecks: input.checks.length
    };
  }

  let workspace = await fetchLatestWorkspaceAssumptionByScenario(input.sourceStudyId, input.scenarioName);

  if (!workspace) {
    const studyDetail = await getStudyDetailSnapshot(input.sourceStudyId);
    if (!studyDetail) {
      throw new Error(`Study ${input.sourceStudyId} was not found.`);
    }

    const countrySeed = Array.from(
      new Set(studyDetail.sites.map((site) => site.countryCode ?? site.countryName).filter(Boolean))
    ) as string[];

    workspace = await insertWorkspaceAssumption({
      ...defaultWorkspaceAssumption(input.sourceStudyId, countrySeed),
      scenarioName: input.scenarioName
    });
  }

  const result = await importWorkspaceExtensions(workspace.id!, {
    mode: input.mode,
    attributes: input.attributes,
    checks: input.checks,
    sourceLabel: input.sourceLabel
  });

  return {
    source: "database" as const,
    importedAttributes: result.attributeCount,
    importedChecks: result.checkCount
  };
}
