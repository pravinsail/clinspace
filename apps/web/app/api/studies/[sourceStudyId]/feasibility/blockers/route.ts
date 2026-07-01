import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { updateFeasibilityBlocker } from "@/lib/feasibility/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json({ error: "Blockers not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      assessment: snapshot.assessment,
      blockers: snapshot.blockers,
      summary: snapshot.readiness.blockerSummary
    },
    meta: { source: snapshot.source, dataset: "feasibility_blockers" }
  });
}

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const body = await request.json();
  const blocker = await updateFeasibilityBlocker(body.blockerId, body.mitigationStatus);

  if (!blocker) {
    return NextResponse.json({ error: "Blocker update failed." }, { status: 404 });
  }

  return NextResponse.json({
    data: blocker,
    meta: { source: "database", dataset: "feasibility_blockers" }
  });
}
