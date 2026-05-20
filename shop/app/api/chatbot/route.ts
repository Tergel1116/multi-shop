import { NextResponse } from "next/server";
import { z } from "zod";

import { answerStoreChatbot } from "@/lib/services/chatbot";
import { pickLocale } from "@/lib/i18n";

const chatbotSchema = z.object({
  locale: z.enum(["mn", "en"]).default("mn"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(1000),
      }),
    )
    .min(1)
    .max(12),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = chatbotSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid chatbot payload" }, { status: 400 });
  }

  const response = await answerStoreChatbot({
    locale: pickLocale(parsed.data.locale),
    messages: parsed.data.messages,
  });

  return NextResponse.json(response);
}
