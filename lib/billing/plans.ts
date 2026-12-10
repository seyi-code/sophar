/**
 * Sophar monetization plans.
 * Early playbook: free/low-cost individuals → paid multi-tenant → enterprise.
 */

export type PlanId = "free" | "starter" | "team" | "business" | "enterprise";

export type PlanDefinition = {
  id: PlanId;
  name: string;
  priceMonthlyUsd: number;
  seatLimit: number;
  deepRunLimit: number;
  documentLimit: number;
  features: string[];
  stripePriceId?: string;
};

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    priceMonthlyUsd: 0,
    seatLimit: 1,
    deepRunLimit: 20,
    documentLimit: 10,
    features: ["1 workspace", "Enterprise vertical", "20 deep-mode runs / month", "10 documents"],
  },
  starter: {
    id: "starter",
    name: "Starter",
    priceMonthlyUsd: 29,
    seatLimit: 3,
    deepRunLimit: 100,
    documentLimit: 50,
    features: ["3 seats", "All public verticals", "100 deep-mode runs / month", "50 documents", "Email support"],
  },
  team: {
    id: "team",
    name: "Team",
    priceMonthlyUsd: 99,
    seatLimit: 10,
    deepRunLimit: 500,
    documentLimit: 250,
    features: ["10 seats", "Usage dashboard", "500 deep-mode runs / month", "250 documents", "Priority support"],
  },
  business: {
    id: "business",
    name: "Business",
    priceMonthlyUsd: 299,
    seatLimit: 25,
    deepRunLimit: 2000,
    documentLimit: 1000,
    features: ["25 seats", "Audit logs", "SSO-ready", "2000 deep-mode runs / month", "Custom vertical pack add-ons"],
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    priceMonthlyUsd: 0,
    seatLimit: 9999,
    deepRunLimit: 999999,
    documentLimit: 999999,
    features: ["Unlimited seats (contracted)", "Private deployment / VPC options", "SSO + SCIM", "Custom tools & SLAs", "Dedicated success"],
  },
};

export function getPlan(id?: string): PlanDefinition {
  if (id && id in PLANS) return PLANS[id as PlanId];
  return PLANS.free;
}
