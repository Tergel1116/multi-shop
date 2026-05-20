"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import { getPusherClient } from "@/lib/pusher-client";
import type { ChatMessageDTO } from "@/lib/types";
import { useLocale } from "./locale-provider";

type BotMessage = {
  id: string;
  role: "user" | "assistant" | "admin";
  body: string;
};

export function ChatWidget() {
  const { data: session } = useSession();
  const { locale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<BotMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      body:
        locale === "en"
          ? "Ask me about products, delivery, returns, or sizing."
          : "Бараа, хүргэлт, буцаалт, размерын талаар асуугаарай.",
    },
  ]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (!conversationId) {
      return;
    }

    const pusher = getPusherClient();
    const channel = pusher?.subscribe(`private-chat-${conversationId}`);
    channel?.bind("chat:message", (payload: { message: ChatMessageDTO }) => {
      if (payload.message.senderId === session?.user?.id) {
        return;
      }
      setMessages((current) => [
        ...current,
        {
          id: payload.message.id,
          role: payload.message.senderType === "admin" ? "admin" : "user",
          body: payload.message.body,
        },
      ]);
    });

    return () => {
      if (channel) {
        pusher?.unsubscribe(channel.name);
      }
    };
  }, [conversationId, session?.user?.id]);

  async function contactAdmin() {
    if (!session?.user) {
      window.location.href = "/login";
      return;
    }

    const response = await fetch("/api/chat/conversations", { method: "POST" });
    const data = (await response.json()) as {
      conversation?: { id: string };
      error?: string;
    };

    if (data.conversation) {
      setConversationId(data.conversation.id);
      setMessages((current) => [
        ...current,
        {
          id: "admin-open",
          role: "assistant",
          body:
            locale === "en"
              ? "Live chat is open. An admin will see your next message."
              : "Live chat нээгдлээ. Таны дараагийн зурвасыг админ шууд харна.",
        },
      ]);
    }
  }

  async function sendMessage() {
    const body = input.trim();

    if (!body) {
      return;
    }

    setInput("");
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", body },
    ]);
    setLoading(true);

    if (conversationId) {
      await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, body }),
      });
      setLoading(false);
      return;
    }

    const response = await fetch("/api/chatbot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locale,
        messages: [...messages, { id: "pending", role: "user", body }]
          .filter((message) => message.role !== "admin")
          .slice(-8)
          .map((message) => ({
            role: message.role === "user" ? "user" : "assistant",
            content: message.body,
          })),
      }),
    });
    const data = (await response.json()) as {
      answer: string;
      needsHuman: boolean;
    };
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        body: data.answer,
      },
    ]);
    setLoading(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-zinc-950 text-white shadow-xl transition hover:scale-105"
        aria-label="Chat"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            className="fixed bottom-24 right-4 z-50 flex h-[620px] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-[8px] border border-black/10 bg-white shadow-2xl sm:right-6"
          >
            <div className="flex items-center justify-between border-b border-black/10 bg-zinc-950 p-4 text-white">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold">Luxe Assistant</p>
                  <p className="text-xs text-white/65">
                    {conversationId ? "Live chat" : "Store chatbot"}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f8f5ef] p-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[82%] rounded-[8px] px-3 py-2 text-sm leading-6 ${
                    message.role === "user"
                      ? "ml-auto bg-zinc-950 text-white"
                      : "bg-white text-zinc-800 shadow-sm"
                  }`}
                >
                  {message.body}
                </div>
              ))}
              {loading ? (
                <div className="w-fit rounded-[8px] bg-white px-3 py-2 text-sm text-zinc-500">
                  ...
                </div>
              ) : null}
            </div>
            {!conversationId ? (
              <button
                type="button"
                onClick={contactAdmin}
                className="border-t border-black/10 bg-white px-4 py-3 text-sm font-bold text-zinc-950 hover:bg-zinc-50"
              >
                {t.contactAdmin}
              </button>
            ) : null}
            <div className="flex gap-2 border-t border-black/10 bg-white p-3">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={t.chatbotPlaceholder}
                className="h-11 flex-1 rounded-full border border-black/10 px-4 text-sm outline-none focus:border-zinc-950"
              />
              <button
                type="button"
                onClick={sendMessage}
                className="grid h-11 w-11 place-items-center rounded-full bg-zinc-950 text-white"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
