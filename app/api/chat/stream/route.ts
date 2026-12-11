import { NextRequest } from "next/server";
import { runOrchestrator, type StreamEvent } from "@/lib/agents/orchestrator";
import { auth } from "@/lib/auth/better-auth";
import { db } from "@/lib/db";
import { chats, messages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { CoreMessage } from "ai";
import { assertWithinLimits, recordUsage } from "@/lib/billing/usage";
import { writeAuditLog } from "@/lib/billing/audit";
import { getOrCreateChat, appendMessage } from "@/lib/chat/history";
import { assertPermission } from "@/lib/auth/rbac";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id || "demo-user";

    const body = await req.json();
    const {
      messages: clientMessages,
      chatId,
      organizationId,
      vertical = "enterprise",
    } = body as {
      messages: CoreMessage[];
      chatId?: string;
      organizationId: string;
      vertical?: string;
    };

    if (!organizationId) {
      return new Response(JSON.stringify({ error: "organizationId required" }), {
        status: 400,
      });
    }

    if (!Array.isArray(clientMessages) || clientMessages.length === 0) {
      return new Response(JSON.stringify({ error: "messages required" }), {
        status: 400,
      });
    }

    const perm = await assertPermission(organizationId, userId, "chat.write");
    if (!perm.ok) {
      return new Response(JSON.stringify({ error: perm.error }), {
        status: perm.status,
      });
    }

    const last = clientMessages[clientMessages.length - 1];
    const lastContent =
      typeof last?.content === "string"
        ? last.content
        : JSON.stringify(last?.content ?? "");

    // CRITICAL: pass vertical so chats stay scoped per vertical
    const chat = await getOrCreateChat({
      organizationId,
      userId,
      chatId,
      title: lastContent.slice(0, 80) || "Chat",
      vertical,
    });
    const activeChatId = chat.id;

    if (last?.role === "user") {
      await appendMessage({
        chatId: activeChatId,
        role: "user",
        content: lastContent,
      });
    }

    const encoder = new TextEncoder();
    let fullAssistant = "";
    let finalCitations: unknown[] = [];
    let finalParts: unknown[] = [];
    let agentSteps: unknown[] = [];

    const limitError = await assertWithinLimits(organizationId, "deep_run");
    if (limitError) {
      return new Response(JSON.stringify({ error: limitError }), { status: 402 });
    }

    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: StreamEvent | { type: "chat_id"; chatId: string }) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          );
        };

        try {
          send({ type: "chat_id", chatId: activeChatId });

          await recordUsage({
            organizationId,
            userId,
            kind: "deep_run",
            metadata: { vertical },
          });
          await writeAuditLog({
            organizationId,
            userId,
            action: "chat.deep_run",
            resource: activeChatId,
            metadata: { vertical },
          });

          for await (const event of runOrchestrator({
            messages: clientMessages,
            organizationId,
            userId,
            chatId: activeChatId,
            vertical,
          })) {
            send(event);

            if (event.type === "token") fullAssistant += event.text;
            if (event.type === "done") fullAssistant = event.fullText;
            if (event.type === "citations") finalCitations = event.citations;
            if (event.type === "parts") finalParts = event.parts;
            if (event.type === "agent_step") {
              agentSteps = [...agentSteps, event.step];
            }
          }

          if (activeChatId && fullAssistant) {
            await db.insert(messages).values({
              chatId: activeChatId,
              role: "assistant",
              content: fullAssistant,
              parts: finalParts as never,
              agentSteps: agentSteps as never,
              citations: finalCitations as never,
            });

            await db
              .update(chats)
              .set({ updatedAt: new Date() })
              .where(eq(chats.id, activeChatId));
          }
        } catch (err) {
          send({
            type: "error",
            message: err instanceof Error ? err.message : String(err),
          });
        } finally {
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("[chat/stream]", err);
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Internal error",
      }),
      { status: 500 }
    );
  }
}
