import { db } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";

export async function writeAuditLog(input: {
  organizationId: string;
  userId?: string;
  action: string;
  resource?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditLogs).values({
      organizationId: input.organizationId,
      userId: input.userId,
      action: input.action,
      resource: input.resource,
      metadata: input.metadata ?? {},
    });
  } catch (err) {
    console.error("[audit]", err);
  }
}
