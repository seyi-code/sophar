import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { getOrgUsage } from "@/lib/billing/usage";
import { PLANS } from "@/lib/billing/plans";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const organizationId = req.nextUrl.searchParams.get("organizationId");
    if (!organizationId) {
      return Response.json({ error: "organizationId required" }, { status: 400 });
    }
    const session = await auth.api.getSession({ headers: req.headers });
    void session;
    const usage = await getOrgUsage(organizationId);
    return Response.json({
      ...usage,
      catalog: Object.values(PLANS).map((p) => ({
        id: p.id,
        name: p.name,
        priceMonthlyUsd: p.priceMonthlyUsd,
        features: p.features,
      })),
    });
  } catch (err) {
    console.error("[billing/usage]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to load usage" },
      { status: 500 }
    );
  }
}
