import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { db } from "@/lib/db";
import { members } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { assertPermission } from "@/lib/auth/rbac";
import { writeAuditLog } from "@/lib/billing/audit";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const actorId = session?.user?.id || "demo-user";
    const body = await req.json();
    const organizationId = String(body.organizationId || "");
    const memberId = String(body.memberId || "");
    const role = String(body.role || "member");

    if (!organizationId || !memberId) {
      return Response.json(
        { error: "organizationId and memberId required" },
        { status: 400 }
      );
    }
    if (!["owner", "admin", "member", "viewer"].includes(role)) {
      return Response.json({ error: "Invalid role" }, { status: 400 });
    }

    const perm = await assertPermission(organizationId, actorId, "team.role_change");
    if (!perm.ok) {
      return Response.json({ error: perm.error }, { status: perm.status });
    }

    const [updated] = await db
      .update(members)
      .set({ role })
      .where(eq(members.id, memberId))
      .returning();

    if (!updated) {
      return Response.json({ error: "Member not found" }, { status: 404 });
    }

    await writeAuditLog({
      organizationId,
      userId: actorId,
      action: "team.role_change",
      resource: memberId,
      metadata: { role, targetUserId: updated.userId },
    });

    return Response.json({ member: updated });
  } catch (err) {
    console.error("[team/role]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
