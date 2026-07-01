import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { insertFeasibilityEvidence } from "@/lib/feasibility/queries";
import type { ConfidenceLevel } from "@/lib/feasibility/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json({ error: "Evidence not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      assessment: snapshot.assessment,
      evidence: snapshot.evidence
    },
    meta: { source: snapshot.source, dataset: "feasibility_evidence" }
  });
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const body = await request.json();
  const evidence = await insertFeasibilityEvidence({
    assessmentId: body.assessmentId,
    entityType: body.entityType ?? "program",
    entityId: body.entityId ?? "",
    evidenceType: body.evidenceType,
    evidenceSource: body.evidenceSource,
    evidenceLink: body.evidenceLink ?? null,
    evidenceOwner: body.evidenceOwner ?? null,
    confidenceLevel: (body.confidenceLevel ?? "Medium") as ConfidenceLevel,
    supportsCheck: body.supportsCheck ?? null,
    status: body.status ?? "Available"
  });

  if (!evidence) {
    return NextResponse.json({ error: "Evidence insert failed." }, { status: 500 });
  }

  return NextResponse.json({
    data: evidence,
    meta: { source: "database", dataset: "feasibility_evidence" }
  });
}
