import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { listChats, listMessages, getOrCreateChat } from "@/lib/chat/history";
import { assertPermission } from "@/lib/auth/rbac";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id || "demo-user";
    const organizationId = req.nextUrl.searchParams.get("organizationId") || "";
    const chatId = req.nextUrl.searchParams.get("chatId");
    const vertical = req.nextUrl.searchParams.get("vertical") || undefined;

    if (!organizationId) {
      return Response.json({ error: "organizationId required" }, { status: 400 });
    }

    const perm = await assertPermission(organizationId, userId, "chat.read");
    if (!perm.ok) {
      return Response.json({ error: perm.error }, { status: perm.status });
    }

    if (chatId) {
      const msgs = await listMessages(chatId);
      return Response.json({
        messages: msgs.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          parts: m.parts,
          agentSteps: m.agentSteps,
          citations: m.citations,
          createdAt: m.createdAt,
        })),
      });
    }

    const chats = await listChats(organizationId, { userId, vertical });
    return Response.json({ chats });
  } catch (err) {
    console.error("[chat/history GET]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id || "demo-user";
    const body = await req.json();
    const organizationId = String(body.organizationId || "");
    if (!organizationId) {
      return Response.json({ error: "organizationId required" }, { status: 400 });
    }

    const perm = await assertPermission(organizationId, userId, "chat.write");
    if (!perm.ok) {
      return Response.json({ error: perm.error }, { status: perm.status });
    }

    const chat = await getOrCreateChat({
      organizationId,
      userId,
      title: body.title || "New chat",
      vertical: body.vertical || "enterprise",
    });

    return Response.json({ chat });
  } catch (err) {
    console.error("[chat/history POST]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
