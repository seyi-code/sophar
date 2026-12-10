import { getPlan, type PlanId } from "./plans";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export async function createCheckoutSession(input: {
  organizationId: string;
  planId: PlanId;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ url: string } | { error: string }> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return { error: "Stripe is not configured (STRIPE_SECRET_KEY missing)" };
  }

  const plan = getPlan(input.planId);
  if (plan.id === "free" || plan.id === "enterprise") {
    return {
      error:
        plan.id === "enterprise"
          ? "Enterprise is sales-assisted. Contact support."
          : "Free plan does not require checkout",
    };
  }

  const priceId =
    process.env[`STRIPE_PRICE_${plan.id.toUpperCase()}`] || plan.stripePriceId;

  const params = new URLSearchParams();
  params.set("mode", "subscription");
  params.set("success_url", input.successUrl);
  params.set("cancel_url", input.cancelUrl);
  params.set("client_reference_id", `${input.organizationId}:${plan.id}`);
  params.set("metadata[organizationId]", input.organizationId);
  params.set("metadata[planId]", plan.id);
  if (input.customerEmail) params.set("customer_email", input.customerEmail);

  if (priceId) {
    params.set("line_items[0][price]", priceId);
    params.set("line_items[0][quantity]", "1");
  } else {
    params.set("line_items[0][price_data][currency]", "usd");
    params.set(
      "line_items[0][price_data][unit_amount]",
      String(Math.round(plan.priceMonthlyUsd * 100))
    );
    params.set("line_items[0][price_data][recurring][interval]", "month");
    params.set(
      "line_items[0][price_data][product_data][name]",
      `Sophar ${plan.name}`
    );
    params.set("line_items[0][quantity]", "1");
  }

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  const json = (await res.json()) as {
    url?: string;
    error?: { message?: string };
  };
  if (!res.ok || !json.url) {
    return { error: json.error?.message || "Checkout session failed" };
  }
  return { url: json.url };
}

export async function applyPlanToOrganization(
  organizationId: string,
  planId: PlanId,
  stripeCustomerId?: string,
  stripeSubscriptionId?: string
) {
  const { db } = await import("@/lib/db");
  const { organizations } = await import("@/lib/db/schema");
  const { eq } = await import("drizzle-orm");
  const plan = getPlan(planId);

  await db
    .update(organizations)
    .set({
      plan: plan.id,
      seatLimit: plan.seatLimit,
      deepRunLimit: plan.deepRunLimit,
      documentLimit: plan.documentLimit,
      stripeCustomerId: stripeCustomerId || undefined,
      stripeSubscriptionId: stripeSubscriptionId || undefined,
      updatedAt: new Date(),
    })
    .where(eq(organizations.id, organizationId));
}
