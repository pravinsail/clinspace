import { getStudyDetailSnapshot } from "@/lib/study-service";
import { getWorkspaceSnapshot } from "@/lib/workspace-service";
import { buildRecruitmentForecast } from "@/lib/forecast";

export async function getRecruitmentForecastSnapshot(sourceStudyId: string) {
  const detail = await getStudyDetailSnapshot(sourceStudyId);
  const workspace = await getWorkspaceSnapshot(sourceStudyId);

  if (!detail || !workspace) {
    return null;
  }

  return {
    study: detail.study,
    workspace: workspace.workspace,
    forecast: buildRecruitmentForecast(detail.study, detail.sites, workspace.workspace),
    source: workspace.source
  };
}
