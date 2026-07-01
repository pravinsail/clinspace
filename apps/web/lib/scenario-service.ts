import { getStudyDetailSnapshot } from "@/lib/study-service";
import { isDatabaseConfigured } from "@/lib/db";
import { buildRecruitmentForecast } from "@/lib/forecast";
import { fetchScenarioByName, fetchStudyScenarios } from "@/lib/scenario-queries";
import { demoWorkspaceScenarios, type StudyWorkspaceAssumption } from "@/lib/workspace";

function scenarioSeed(studyId: string, targetCountries: string[] = []) {
  return demoWorkspaceScenarios(studyId, targetCountries);
}

function resolveComparisonDefaults(
  scenarios: StudyWorkspaceAssumption[],
  leftScenarioName?: string,
  rightScenarioName?: string
) {
  const left =
    scenarios.find((scenario) => scenario.scenarioName === leftScenarioName) ??
    scenarios[0] ??
    null;
  const right =
    scenarios.find((scenario) => scenario.scenarioName === rightScenarioName) ??
    scenarios.find((scenario) => scenario.scenarioName !== left?.scenarioName) ??
    left;

  return { left, right };
}

export async function getScenarioListSnapshot(sourceStudyId: string) {
  const studyDetail = await getStudyDetailSnapshot(sourceStudyId);
  if (!studyDetail) {
    return null;
  }

  const countrySeed = Array.from(
    new Set(studyDetail.sites.map((site) => site.countryCode ?? site.countryName).filter(Boolean))
  ) as string[];

  if (isDatabaseConfigured()) {
    try {
      const scenarios = await fetchStudyScenarios(sourceStudyId);
      return {
        study: studyDetail.study,
        scenarios: scenarios.length > 0 ? scenarios : scenarioSeed(sourceStudyId, countrySeed),
        source: scenarios.length > 0 ? ("database" as const) : ("mock" as const)
      };
    } catch (error) {
      console.error("Failed to load scenario list from database.", error);
    }
  }

  return {
    study: studyDetail.study,
    scenarios: scenarioSeed(sourceStudyId, countrySeed),
    source: "mock" as const
  };
}

export async function getScenarioComparisonSnapshot(
  sourceStudyId: string,
  leftScenarioName?: string,
  rightScenarioName?: string
) {
  const studyDetail = await getStudyDetailSnapshot(sourceStudyId);
  if (!studyDetail) {
    return null;
  }

  const countrySeed = Array.from(
    new Set(studyDetail.sites.map((site) => site.countryCode ?? site.countryName).filter(Boolean))
  ) as string[];

  if (!isDatabaseConfigured()) {
    const scenarios = scenarioSeed(sourceStudyId, countrySeed);
    const { left, right } = resolveComparisonDefaults(scenarios, leftScenarioName, rightScenarioName);
    if (!left || !right) {
      return null;
    }

    return {
      study: studyDetail.study,
      left: {
        workspace: left,
        forecast: buildRecruitmentForecast(studyDetail.study, studyDetail.sites, left)
      },
      right: {
        workspace: right,
        forecast: buildRecruitmentForecast(studyDetail.study, studyDetail.sites, right)
      },
      source: "mock" as const
    };
  }

  try {
    const scenarios = await fetchStudyScenarios(sourceStudyId);
    const seeded = scenarios.length > 0 ? scenarios : scenarioSeed(sourceStudyId, countrySeed);
    const { left, right } = resolveComparisonDefaults(seeded, leftScenarioName, rightScenarioName);

    if (!left || !right) {
      return null;
    }

    return {
      study: studyDetail.study,
      left: {
        workspace: left,
        forecast: buildRecruitmentForecast(studyDetail.study, studyDetail.sites, left)
      },
      right: {
        workspace: right,
        forecast: buildRecruitmentForecast(studyDetail.study, studyDetail.sites, right)
      },
      source: "database" as const
    };
  } catch (error) {
    console.error("Failed to load scenario comparison from database.", error);
    return null;
  }
}
