import { NextRequest } from "next/server";
import Stripe from "stripe";
import { applyPlanToOrganization } from "@/lib/billing/stripe";
import type { PlanId } from "@/lib/billing/plans";
import { writeAuditLog } from "@/lib/billing/audit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const raw = await req.text();

  let event: Stripe.Event;

  if (secret && webhookSecret) {
    const stripe = new Stripe(secret);
    const sig = req.headers.get("stripe-signature");
    if (!sig) {
      return Response.json({ error: "Missing stripe-signature" }, { status: 400 });
    }
    try {
      event = stripe.webhooks.constructEvent(raw, sig, webhookSecret);
    } catch (err) {
      console.error("[stripe webhook] signature", err);
      return Response.json(
        { error: err instanceof Error ? err.message : "Invalid signature" },
        { status: 400 }
      );
    }
  } else {
    try {
      event = JSON.parse(raw) as Stripe.Event;
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }
  }

  try {
    if (event.type === "checkout.session.completed") {
      const obj = event.data.object as Stripe.Checkout.Session;
      const meta = (obj.metadata || {}) as Record<string, string>;
      const organizationId =
        meta.organizationId ||
        String(obj.client_reference_id || "").split(":")[0];
      const planId = (meta.planId ||
        String(obj.client_reference_id || "").split(":")[1] ||
        "starter") as PlanId;

      if (organizationId && planId) {
        await applyPlanToOrganization(
          organizationId,
          planId,
          typeof obj.customer === "string" ? obj.customer : undefined,
          typeof obj.subscription === "string" ? obj.subscription : undefined
        );
        await writeAuditLog({
          organizationId,
          action: "billing.checkout_completed",
          metadata: { planId, sessionId: obj.id },
        });
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const obj = event.data.object as Stripe.Subscription;
      const organizationId = (obj.metadata || {}).organizationId;
      if (organizationId) {
        await applyPlanToOrganization(organizationId, "free");
        await writeAuditLog({
          organizationId,
          action: "billing.subscription_canceled",
          metadata: { subscriptionId: obj.id },
        });
      }
    }

    return Response.json({ received: true });
  } catch (err) {
    console.error("[stripe webhook]", err);
    return Response.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
