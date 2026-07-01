import { NextResponse } from "next/server";
import { getStudyDetailSnapshot } from "@/lib/study-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const detail = await getStudyDetailSnapshot(sourceStudyId);

  if (!detail) {
    return NextResponse.json(
      {
        error: `Study ${sourceStudyId} was not found.`
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: detail,
    meta: {
      source: detail.source,
      dataset: "study_detail"
    }
  });
}
