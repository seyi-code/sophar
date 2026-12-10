import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { db } from "@/lib/db";
import { organizations, members, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { generateId } from "@/lib/utils/id";
import { getPlan } from "@/lib/billing/plans";
import { writeAuditLog } from "@/lib/billing/audit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    let userId = session?.user?.id;

    if (!userId) {
      userId = "demo-user";
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      if (existing.length === 0) {
        await db.insert(users).values({
          id: userId,
          name: "Demo User",
          email: "demo@sophar.local",
          emailVerified: true,
        });
      }
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return Response.json({ error: "name is required" }, { status: 400 });
    }

    const vertical = String(body.vertical || "enterprise");
    const baseSlug =
      String(body.slug || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 48) || "workspace";
    const slug = `${baseSlug}-${generateId(6)}`;

    const plan = getPlan("free");
    const [org] = await db
      .insert(organizations)
      .values({
        name,
        slug,
        vertical,
        plan: plan.id,
        seatLimit: plan.seatLimit,
        deepRunLimit: plan.deepRunLimit,
        documentLimit: plan.documentLimit,
      })
      .returning();

    await db.insert(members).values({
      organizationId: org.id,
      userId,
      role: "owner",
    });

    await writeAuditLog({
      organizationId: org.id,
      userId,
      action: "organization.create",
      resource: org.id,
      metadata: { name, vertical, plan: plan.id },
    });

    return Response.json({ organization: org });
  } catch (err) {
    console.error("[organizations POST]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to create organization" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id || "demo-user";

    const rows = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        vertical: organizations.vertical,
        plan: organizations.plan,
        role: members.role,
        createdAt: organizations.createdAt,
      })
      .from(members)
      .innerJoin(organizations, eq(members.organizationId, organizations.id))
      .where(eq(members.userId, userId));

    return Response.json({ organizations: rows });
  } catch (err) {
    console.error("[organizations GET]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to list organizations" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id || "demo-user";
    const body = await req.json();
    const organizationId = String(body.organizationId || "");
    if (!organizationId) {
      return Response.json({ error: "organizationId required" }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (body.vertical) updates.vertical = String(body.vertical);
    if (body.name) updates.name = String(body.name).trim();

    const [org] = await db
      .update(organizations)
      .set(updates)
      .where(eq(organizations.id, organizationId))
      .returning();

    if (!org) {
      return Response.json({ error: "Organization not found" }, { status: 404 });
    }

    await writeAuditLog({
      organizationId,
      userId,
      action: "organization.update",
      resource: organizationId,
      metadata: { vertical: body.vertical, name: body.name },
    });

    return Response.json({ organization: org });
  } catch (err) {
    console.error("[organizations PATCH]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to update organization" },
      { status: 500 }
    );
  }
}
