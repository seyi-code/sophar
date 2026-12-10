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
}) {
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
    if (existing) return existing;
  }

  const [chat] = await db
    .insert(chats)
    .values({
      organizationId: input.organizationId,
      userId: input.userId,
      title: input.title || "New chat",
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

export async function listChats(
  organizationId: string,
  userId?: string,
  limit = 30
) {
  const rows = await db
    .select()
    .from(chats)
    .where(eq(chats.organizationId, organizationId))
    .orderBy(desc(chats.updatedAt))
    .limit(limit);

  if (userId && userId !== "demo-user") {
    return rows.filter((c) => c.userId === userId || !c.userId);
  }
  return rows;
}
