import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizations, usageEvents, documents, members } from "@/lib/db/schema";
import { getPlan } from "./plans";

export type UsageKind = "deep_run" | "document_ingest" | "seat_active" | "storage_mb";

export async function recordUsage(input: {
  organizationId: string;
  userId?: string;
  kind: UsageKind;
  quantity?: number;
  metadata?: Record<string, unknown>;
}) {
  await db.insert(usageEvents).values({
    organizationId: input.organizationId,
    userId: input.userId,
    kind: input.kind,
    quantity: input.quantity ?? 1,
    metadata: input.metadata ?? {},
  });
}

function monthStart(): Date {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

export async function getOrgUsage(organizationId: string) {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) throw new Error("Organization not found");

  const plan = getPlan(org.plan);
  const start = monthStart();

  const [deepRuns] = await db
    .select({ total: sql<number>`coalesce(sum(${usageEvents.quantity}), 0)` })
    .from(usageEvents)
    .where(
      and(
        eq(usageEvents.organizationId, organizationId),
        eq(usageEvents.kind, "deep_run"),
        gte(usageEvents.createdAt, start)
      )
    );

  const [docCount] = await db
    .select({ total: sql<number>`count(*)` })
    .from(documents)
    .where(eq(documents.organizationId, organizationId));

  const [seatCount] = await db
    .select({ total: sql<number>`count(*)` })
    .from(members)
    .where(eq(members.organizationId, organizationId));

  const deepRunUsed = Number(deepRuns?.total ?? 0);
  const documentsUsed = Number(docCount?.total ?? 0);
  const seatsUsed = Number(seatCount?.total ?? 0);

  return {
    plan: plan.id,
    planName: plan.name,
    limits: {
      seats: org.seatLimit ?? plan.seatLimit,
      deepRuns: org.deepRunLimit ?? plan.deepRunLimit,
      documents: org.documentLimit ?? plan.documentLimit,
    },
    used: {
      seats: seatsUsed,
      deepRuns: deepRunUsed,
      documents: documentsUsed,
    },
    remaining: {
      deepRuns: Math.max(0, (org.deepRunLimit ?? plan.deepRunLimit) - deepRunUsed),
      documents: Math.max(0, (org.documentLimit ?? plan.documentLimit) - documentsUsed),
      seats: Math.max(0, (org.seatLimit ?? plan.seatLimit) - seatsUsed),
    },
  };
}

export async function assertWithinLimits(
  organizationId: string,
  kind: "deep_run" | "document_ingest"
): Promise<string | null> {
  const usage = await getOrgUsage(organizationId);
  if (kind === "deep_run" && usage.remaining.deepRuns <= 0) {
    return `Deep-mode run limit reached for plan "${usage.planName}". Upgrade to continue.`;
  }
  if (kind === "document_ingest" && usage.remaining.documents <= 0) {
    return `Document limit reached for plan "${usage.planName}". Upgrade or remove documents.`;
  }
  return null;
}
