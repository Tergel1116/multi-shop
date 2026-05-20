import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";

import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { createNotification } from "@/lib/data/notifications";
import { triggerRealtime } from "@/lib/services/realtime";
import type { ChatConversationDTO, ChatMessageDTO, SenderType } from "@/lib/types";

function toMessageDTO(message: typeof schema.chatMessages.$inferSelect): ChatMessageDTO {
  return {
    id: message.id,
    conversationId: message.conversationId,
    senderType: message.senderType,
    senderId: message.senderId,
    body: message.body,
    readAt: message.readAt,
    createdAt: message.createdAt,
  };
}

function toConversationDTO(
  conversation: typeof schema.chatConversations.$inferSelect,
  messages: (typeof schema.chatMessages.$inferSelect)[] = [],
): ChatConversationDTO {
  return {
    id: conversation.id,
    userId: conversation.userId,
    status: conversation.status,
    subject: conversation.subject,
    lastMessageAt: conversation.lastMessageAt,
    unreadForAdmin: conversation.unreadForAdmin,
    unreadForUser: conversation.unreadForUser,
    messages: messages.map(toMessageDTO),
  };
}

export async function getOrCreateConversation(userId: string) {
  if (!isDatabaseConfigured) {
    throw new Error("DATABASE_URL is required for live chat.");
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(schema.chatConversations)
    .where(
      and(
        eq(schema.chatConversations.userId, userId),
        eq(schema.chatConversations.status, "open"),
      ),
    )
    .limit(1);

  if (existing) {
    return toConversationDTO(existing);
  }

  const [conversation] = await db
    .insert(schema.chatConversations)
    .values({
      id: nanoid(),
      userId,
      subject: "Store support",
    })
    .returning();

  return toConversationDTO(conversation);
}

export async function listConversations() {
  if (!isDatabaseConfigured) {
    return [];
  }

  const db = getDb();
  const conversations = await db
    .select()
    .from(schema.chatConversations)
    .orderBy(desc(schema.chatConversations.lastMessageAt))
    .limit(80);

  return conversations.map((conversation) => toConversationDTO(conversation));
}

export async function getConversationWithMessages(conversationId: string) {
  if (!isDatabaseConfigured) {
    return null;
  }

  const db = getDb();
  const [conversation] = await db
    .select()
    .from(schema.chatConversations)
    .where(eq(schema.chatConversations.id, conversationId))
    .limit(1);

  if (!conversation) {
    return null;
  }

  const messages = await db
    .select()
    .from(schema.chatMessages)
    .where(eq(schema.chatMessages.conversationId, conversationId))
    .orderBy(schema.chatMessages.createdAt);

  return toConversationDTO(conversation, messages);
}

export async function sendChatMessage(input: {
  conversationId: string;
  senderType: SenderType;
  senderId?: string | null;
  body: string;
}) {
  if (!isDatabaseConfigured) {
    throw new Error("DATABASE_URL is required for live chat.");
  }

  const db = getDb();
  const [message] = await db
    .insert(schema.chatMessages)
    .values({
      id: nanoid(),
      conversationId: input.conversationId,
      senderType: input.senderType,
      senderId: input.senderId,
      body: input.body,
    })
    .returning();

  const unreadField =
    input.senderType === "admin"
      ? { unreadForUser: sql`${schema.chatConversations.unreadForUser} + 1` }
      : { unreadForAdmin: sql`${schema.chatConversations.unreadForAdmin} + 1` };

  const [conversation] = await db
    .update(schema.chatConversations)
    .set({
      ...unreadField,
      lastMessageAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(schema.chatConversations.id, input.conversationId))
    .returning();

  if (input.senderType === "user") {
    await createNotification({
      recipientRole: "admin",
      type: "chat",
      titleMn: "Шинэ чат",
      titleEn: "New chat message",
      bodyMn: input.body,
      bodyEn: input.body,
      href: `/admin/chats?conversation=${input.conversationId}`,
    });
  } else if (conversation) {
    await createNotification({
      recipientId: conversation.userId,
      type: "chat",
      titleMn: "Админаас хариу ирлээ",
      titleEn: "Admin replied",
      bodyMn: input.body,
      bodyEn: input.body,
      href: `/?chat=${input.conversationId}`,
    });
  }

  const dto = toMessageDTO(message);
  await triggerRealtime(`private-chat-${input.conversationId}`, "chat:message", {
    message: dto,
  });

  return dto;
}

export async function markConversationRead(
  conversationId: string,
  reader: "admin" | "user",
) {
  if (!isDatabaseConfigured) {
    return;
  }

  const db = getDb();
  await db
    .update(schema.chatConversations)
    .set(
      reader === "admin"
        ? { unreadForAdmin: 0, updatedAt: new Date() }
        : { unreadForUser: 0, updatedAt: new Date() },
    )
    .where(eq(schema.chatConversations.id, conversationId));
}
