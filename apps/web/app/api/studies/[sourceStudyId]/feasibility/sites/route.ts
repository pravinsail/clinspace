import { NextResponse } from "next/server";
import { getFeasibilityWorkspaceSnapshot } from "@/lib/feasibility/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sourceStudyId: string }> }
) {
  const { sourceStudyId } = await params;
  const snapshot = await getFeasibilityWorkspaceSnapshot(sourceStudyId);

  if (!snapshot) {
    return NextResponse.json({ error: "Sites not found." }, { status: 404 });
  }

  const sites = snapshot.sites.map((item) => {
    const recommendation = snapshot.readiness.siteRecommendations.find(
      (r) => r.siteId === item.site.siteId
    );
    return {
      site: item.site,
      capability: item.capability,
      performance: item.performance,
      protocol: item.protocol,
      recommendation: recommendation ?? null
    };
  });

  return NextResponse.json({
    data: {
      assessment: snapshot.assessment,
      documentGate: snapshot.readiness.documentGate,
      sites
    },
    meta: { source: snapshot.source, dataset: "feasibility_sites" }
  });
}
