import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { getMembership, type OrgRole } from "@/lib/auth/rbac";

export const runtime = "nodejs";

/**
 * GET /api/me?organizationId=
 * Returns session user + role in the org (for RBAC UI).
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const organizationId = req.nextUrl.searchParams.get("organizationId") || "";

    if (!session?.user) {
      return Response.json({
        authenticated: false,
        user: null,
        role: organizationId ? ("owner" as OrgRole) : null, // demo fallback only when org present
        demo: true,
      });
    }

    let role: OrgRole | null = null;
    if (organizationId) {
      const m = await getMembership(organizationId, session.user.id);
      role = m?.role ?? null;
    }

    return Response.json({
      authenticated: true,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      },
      role,
      demo: false,
    });
  } catch (err) {
    console.error("[me]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
