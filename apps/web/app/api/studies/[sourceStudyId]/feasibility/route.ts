import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { insertAssessment, updateAssessment } from "@/lib/feasibility/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json(
      { error: `Feasibility workspace for study ${sourceStudyId} was not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: snapshot,
    meta: {
      source: snapshot.source,
      dataset: "feasibility_workspace"
    }
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const body = await request.json();
  const assessment = await insertAssessment({
    sourceStudyId,
    protocolNumber: body.protocolNumber,
    protocolVersion: body.protocolVersion ?? null,
    assessmentName: body.assessmentName,
    assessmentScope: body.assessmentScope,
    assessmentStatus: body.assessmentStatus ?? "Draft",
    requestedBy: body.requestedBy,
    assessmentOwner: body.assessmentOwner,
    targetDecisionDate: body.targetDecisionDate ?? null
  });

  return NextResponse.json({
    data: assessment,
    meta: { source: "database", dataset: "feasibility_assessment" }
  });
}

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const body = await request.json();
  const assessment = await updateAssessment(body.assessmentId, body.assessmentStatus);

  if (!assessment) {
    return NextResponse.json({ error: "Assessment update failed." }, { status: 404 });
  }

  return NextResponse.json({
    data: assessment,
    meta: { source: "database", dataset: "feasibility_assessment" }
  });
}
