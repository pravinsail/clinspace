import { NextResponse } from "next/server";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json({ error: "Handoff not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      assessment: snapshot.assessment,
      handoff: snapshot.handoff
    },
    meta: { source: snapshot.source, dataset: "feasibility_handoff" }
  });
}
