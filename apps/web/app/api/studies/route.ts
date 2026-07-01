import { NextResponse } from "next/server";
import { getStudySnapshot } from "@/lib/study-service";

export async function GET() {
  const snapshot = await getStudySnapshot();

  return NextResponse.json({
    data: snapshot.studies,
    meta: {
      source: snapshot.source,
      dataset: "studies"
    }
  });
}
