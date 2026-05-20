import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import {
  getConversationWithMessages,
  markConversationRead,
  sendChatMessage,
} from "@/lib/data/chat";

const messageSchema = z.object({
  conversationId: z.string().min(1),
  body: z.string().min(1).max(2000),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = messageSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }

  const conversation = await getConversationWithMessages(
    parsed.data.conversationId,
  );

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  if (user.role !== "admin" && conversation.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const message = await sendChatMessage({
    conversationId: parsed.data.conversationId,
    body: parsed.data.body,
    senderId: user.id,
    senderType: user.role === "admin" ? "admin" : "user",
  });

  await markConversationRead(
    parsed.data.conversationId,
    user.role === "admin" ? "admin" : "user",
  );

  return NextResponse.json({ message });
}
