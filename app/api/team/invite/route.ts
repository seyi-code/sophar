import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { db } from "@/lib/db";
import { users, members } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { generateId } from "@/lib/utils/id";
import { writeAuditLog } from "@/lib/billing/audit";
import { getOrgUsage } from "@/lib/billing/usage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const inviterId = session?.user?.id || "demo-user";
    const body = await req.json();
    const organizationId = String(body.organizationId || "");
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || email.split("@")[0] || "Member").trim();
    const role = body.role === "admin" ? "admin" : "member";

    if (!organizationId || !email || !email.includes("@")) {
      return Response.json(
        { error: "organizationId and valid email required" },
        { status: 400 }
      );
    }

    const usage = await getOrgUsage(organizationId);
    if (usage.remaining.seats <= 0) {
      return Response.json(
        {
          error: `Seat limit reached for plan "${usage.planName}". Upgrade to invite more members.`,
        },
        { status: 402 }
      );
    }

    if (inviterId !== "demo-user") {
      const [membership] = await db
        .select()
        .from(members)
        .where(
          and(
            eq(members.organizationId, organizationId),
            eq(members.userId, inviterId)
          )
        )
        .limit(1);
      if (!membership || !["owner", "admin"].includes(membership.role)) {
        return Response.json({ error: "Only owners/admins can invite" }, { status: 403 });
      }
    }

    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      const id = `user_${generateId(12)}`;
      [user] = await db
        .insert(users)
        .values({ id, name, email, emailVerified: false })
        .returning();
    }

    const existing = await db
      .select()
      .from(members)
      .where(
        and(eq(members.organizationId, organizationId), eq(members.userId, user.id))
      )
      .limit(1);

    if (existing.length) {
      return Response.json({
        ok: true,
        alreadyMember: true,
        member: existing[0],
        user: { id: user.id, email: user.email, name: user.name },
      });
    }

    const [member] = await db
      .insert(members)
      .values({ organizationId, userId: user.id, role })
      .returning();

    await writeAuditLog({
      organizationId,
      userId: inviterId,
      action: "team.invite",
      resource: user.id,
      metadata: { email, role },
    });

    const resendKey = process.env.RESEND_API_KEY;
    let emailSent = false;
    if (resendKey) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://sophar.vercel.app";
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || "Sophar <onboarding@resend.dev>",
            to: [email],
            subject: "You've been invited to a Sophar workspace",
            text: `You've been invited as ${role}. Open ${appUrl} and sign in with ${email}.`,
          }),
        });
        emailSent = res.ok;
      } catch {
        emailSent = false;
      }
    }

    return Response.json({
      ok: true,
      member,
      user: { id: user.id, email: user.email, name: user.name },
      emailSent,
    });
  } catch (err) {
    console.error("[team/invite]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Invite failed" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const organizationId = req.nextUrl.searchParams.get("organizationId");
  if (!organizationId) {
    return Response.json({ error: "organizationId required" }, { status: 400 });
  }

  const rows = await db
    .select({
      id: members.id,
      role: members.role,
      userId: members.userId,
      name: users.name,
      email: users.email,
      createdAt: members.createdAt,
    })
    .from(members)
    .innerJoin(users, eq(members.userId, users.id))
    .where(eq(members.organizationId, organizationId));

  return Response.json({ members: rows });
}
