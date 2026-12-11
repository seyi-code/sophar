import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  chats,
  messages,
  type AgentStep,
  type MessagePart,
  type Citation,
} from "@/lib/db/schema";

export async function getOrCreateChat(input: {
  organizationId: string;
  userId: string;
  chatId?: string | null;
  title?: string;
  vertical?: string;
}) {
  const vertical = input.vertical || "enterprise";

  if (input.chatId) {
    const [existing] = await db
      .select()
      .from(chats)
      .where(
        and(
          eq(chats.id, input.chatId),
          eq(chats.organizationId, input.organizationId)
        )
      )
      .limit(1);
    if (existing) {
      const existingVertical =
        (existing as { vertical?: string }).vertical || "enterprise";
      if (existingVertical === vertical) return existing;
    }
  }

  const [chat] = await db
    .insert(chats)
    .values({
      organizationId: input.organizationId,
      userId: input.userId,
      title: input.title || "New chat",
      vertical,
    })
    .returning();
  return chat;
}

export async function appendMessage(input: {
  chatId: string;
  role: "user" | "assistant" | "system";
  content: string;
  parts?: MessagePart[] | null;
  agentSteps?: AgentStep[] | null;
  citations?: Citation[] | null;
}) {
  const [row] = await db
    .insert(messages)
    .values({
      chatId: input.chatId,
      role: input.role,
      content: input.content,
      parts: input.parts || null,
      agentSteps: input.agentSteps || null,
      citations: input.citations || null,
    })
    .returning();

  await db
    .update(chats)
    .set({ updatedAt: new Date() })
    .where(eq(chats.id, input.chatId));

  return row;
}

export async function listMessages(chatId: string, limit = 100) {
  return db
    .select()
    .from(messages)
    .where(eq(messages.chatId, chatId))
    .orderBy(messages.createdAt)
    .limit(limit);
}

/** Accept opts object, or legacy string userId as second arg. */
export async function listChats(
  organizationId: string,
  optsOrUserId?: string | { userId?: string; vertical?: string; limit?: number }
) {
  const opts =
    typeof optsOrUserId === "string"
      ? { userId: optsOrUserId }
      : optsOrUserId || {};

  const limit = opts.limit ?? 30;
  let rows = await db
    .select()
    .from(chats)
    .where(eq(chats.organizationId, organizationId))
    .orderBy(desc(chats.updatedAt))
    .limit(limit * 2);

  if (opts.vertical) {
    rows = rows.filter((c) => {
      const v = (c as { vertical?: string }).vertical || "enterprise";
      return v === opts.vertical;
    });
  }

  if (opts.userId && opts.userId !== "demo-user") {
    rows = rows.filter((c) => c.userId === opts.userId || !c.userId);
  }

  return rows.slice(0, limit);
}
