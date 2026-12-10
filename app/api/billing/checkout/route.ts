import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { createCheckoutSession } from "@/lib/billing/stripe";
import type { PlanId } from "@/lib/billing/plans";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const body = await req.json();
    const organizationId = String(body.organizationId || "");
    const planId = String(body.planId || "") as PlanId;

    if (!organizationId || !planId) {
      return Response.json(
        { error: "organizationId and planId required" },
        { status: 400 }
      );
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000";

    const result = await createCheckoutSession({
      organizationId,
      planId,
      customerEmail: session?.user?.email,
      successUrl: `${appUrl}/?billing=success&plan=${planId}`,
      cancelUrl: `${appUrl}/?billing=cancel`,
    });

    if ("error" in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }
    return Response.json({ url: result.url });
  } catch (err) {
    console.error("[billing/checkout]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 500 }
    );
  }
}
