import {
  mockStudyOverview,
  mockStudySites,
  type StudyDetail,
  type StudyOverview
} from "@/lib/studies";
import { isDatabaseConfigured } from "@/lib/db";
import { fetchStudyDetail, fetchStudyOverview } from "@/lib/study-queries";

export type StudySnapshot = {
  studies: StudyOverview[];
  source: "mock" | "database";
};

export async function getStudySnapshot(): Promise<StudySnapshot> {
  if (isDatabaseConfigured()) {
    try {
      const studies = await fetchStudyOverview();
      return {
        studies,
        source: "database"
      };
    } catch (error) {
      console.error("Failed to load study overview from database.", error);
    }
  }

  return {
    studies: mockStudyOverview,
    source: "mock"
  };
}

export async function getStudyDetailSnapshot(sourceStudyId: string): Promise<(StudyDetail & { source: "mock" | "database" }) | null> {
  if (isDatabaseConfigured()) {
    try {
      const detail = await fetchStudyDetail(sourceStudyId);
      if (detail) {
        return {
          ...detail,
          source: "database"
        };
      }
    } catch (error) {
      console.error("Failed to load study detail from database.", error);
    }
  }

  const study = mockStudyOverview.find((item) => item.sourceStudyId === sourceStudyId);
  if (!study) {
    return null;
  }

  return {
    study,
    sites: mockStudySites.filter((site) => site.sourceStudyId === sourceStudyId),
    source: "mock"
  };
}
