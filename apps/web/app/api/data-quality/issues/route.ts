import { NextResponse } from "next/server";
import { getDataQualitySnapshot } from "@/lib/data-quality-service";

export async function GET() {
  const snapshot = await getDataQualitySnapshot();
  return NextResponse.json({
    data: snapshot.issues,
    meta: {
      source: snapshot.source,
      dataset: "normalization_issues"
    }
  });
}
