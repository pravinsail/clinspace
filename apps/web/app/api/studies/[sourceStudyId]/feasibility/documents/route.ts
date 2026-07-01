import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { updateAssessmentDocument } from "@/lib/feasibility/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json({ error: "Documents not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      assessment: snapshot.assessment,
      documents: snapshot.documents,
      gate: snapshot.readiness.documentGate
    },
    meta: { source: snapshot.source, dataset: "feasibility_documents" }
  });
}

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const body = await request.json();
  const document = await updateAssessmentDocument(
    body.assessmentDocumentId,
    body.status,
    body.owner,
    body.evidenceLink
  );

  if (!document) {
    return NextResponse.json({ error: "Document update failed." }, { status: 404 });
  }

  return NextResponse.json({
    data: document,
    meta: { source: "database", dataset: "feasibility_documents" }
  });
}
