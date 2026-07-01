import { NextResponse } from "next/server";
import { getWorkspaceSnapshot } from "@/lib/workspace-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json(
      {
        error: `Workspace for study ${sourceStudyId} was not found.`
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: snapshot,
    meta: {
      source: snapshot.source,
      dataset: "study_workspace"
    }
  });
}
