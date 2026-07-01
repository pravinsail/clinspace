import { NextResponse } from "next/server";
import { getDataQualitySnapshot } from "@/lib/data-quality-service";

export async function GET() {
  const snapshot = await getDataQualitySnapshot();
  return NextResponse.json({
    data: snapshot.summary,
    meta: {
      source: snapshot.source,
      dataset: "issue_summary"
    }
  });
}
