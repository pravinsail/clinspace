import { NextResponse } from "next/server";
import { getScenarioListSnapshot } from "@/lib/scenario-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getScenarioListSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json(
      { error: `Scenarios for study ${sourceStudyId} were not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: snapshot,
    meta: {
      source: snapshot.source,
      dataset: "study_scenarios"
    }
  });
}
