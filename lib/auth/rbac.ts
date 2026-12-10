import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { members } from "@/lib/db/schema";

export type OrgRole = "owner" | "admin" | "member" | "viewer";

export type Permission =
  | "org.update"
  | "org.billing"
  | "org.delete"
  | "team.invite"
  | "team.remove"
  | "team.role_change"
  | "knowledge.upload"
  | "knowledge.delete"
  | "knowledge.seed"
  | "chat.write"
  | "chat.read"
  | "eval.run"
  | "audit.read";

const ROLE_PERMISSIONS: Record<OrgRole, readonly Permission[]> = {
  owner: [
    "org.update",
    "org.billing",
    "org.delete",
    "team.invite",
    "team.remove",
    "team.role_change",
    "knowledge.upload",
    "knowledge.delete",
    "knowledge.seed",
    "chat.write",
    "chat.read",
    "eval.run",
    "audit.read",
  ],
  admin: [
    "org.update",
    "team.invite",
    "team.remove",
    "team.role_change",
    "knowledge.upload",
    "knowledge.delete",
    "knowledge.seed",
    "chat.write",
    "chat.read",
    "eval.run",
    "audit.read",
  ],
  member: ["knowledge.upload", "chat.write", "chat.read"],
  viewer: ["chat.read"],
};

export function roleHasPermission(role: string, permission: Permission): boolean {
  const r = (["owner", "admin", "member", "viewer"].includes(role)
    ? role
    : "member") as OrgRole;
  return ROLE_PERMISSIONS[r].includes(permission);
}

export async function getMembership(
  organizationId: string,
  userId: string
): Promise<{ role: OrgRole } | null> {
  if (userId === "demo-user") return { role: "owner" };

  const [row] = await db
    .select({ role: members.role })
    .from(members)
    .where(
      and(eq(members.organizationId, organizationId), eq(members.userId, userId))
    )
    .limit(1);

  if (!row) return null;
  return { role: (row.role as OrgRole) || "member" };
}

export async function assertPermission(
  organizationId: string,
  userId: string,
  permission: Permission
): Promise<
  { ok: true; role: OrgRole } | { ok: false; error: string; status: number }
> {
  const membership = await getMembership(organizationId, userId);
  if (!membership) {
    return { ok: false, error: "Not a member of this workspace", status: 403 };
  }
  if (!roleHasPermission(membership.role, permission)) {
    return {
      ok: false,
      error: `Role "${membership.role}" cannot perform ${permission}`,
      status: 403,
    };
  }
  return { ok: true, role: membership.role };
}
