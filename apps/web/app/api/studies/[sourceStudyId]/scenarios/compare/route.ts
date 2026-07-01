import { NextResponse } from "next/server";
import { getScenarioComparisonSnapshot } from "@/lib/scenario-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const url = new URL(request.url);
  const left = url.searchParams.get("left") ?? undefined;
  const right = url.searchParams.get("right") ?? undefined;

  const snapshot = await getScenarioComparisonSnapshot(sourceStudyId, left, right);
  if (!snapshot) {
    return NextResponse.json(
      { error: `Scenario comparison for study ${sourceStudyId} could not be built.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: snapshot,
    meta: {
      source: snapshot.source,
      dataset: "scenario_comparison"
    }
  });
}
