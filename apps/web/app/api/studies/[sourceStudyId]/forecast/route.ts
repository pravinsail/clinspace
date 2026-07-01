import { NextResponse } from "next/server";
import { getRecruitmentForecastSnapshot } from "@/lib/forecast-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getRecruitmentForecastSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json(
      { error: `Forecast for study ${sourceStudyId} was not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: snapshot,
    meta: {
      source: snapshot.source,
      dataset: "recruitment_forecast"
    }
  });
}
