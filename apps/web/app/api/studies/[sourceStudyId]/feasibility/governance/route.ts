import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";
import { insertGovernanceDecision, updateGovernanceDecision } from "@/lib/feasibility/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json({ error: "Governance not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      assessment: snapshot.assessment,
      governance: snapshot.governance
    },
    meta: { source: snapshot.source, dataset: "feasibility_governance" }
  });
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const body = await request.json();
  const decision = await insertGovernanceDecision(body);

  return NextResponse.json({
    data: decision,
    meta: { source: "database", dataset: "feasibility_governance" }
  });
}

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database-backed writes are unavailable in mock mode." }, { status: 503 });
  }
  const body = await request.json();
  const decision = await updateGovernanceDecision(body.decisionId, body.decisionStatus);

  if (!decision) {
    return NextResponse.json({ error: "Governance update failed." }, { status: 404 });
  }

  return NextResponse.json({
    data: decision,
    meta: { source: "database", dataset: "feasibility_governance" }
  });
}
