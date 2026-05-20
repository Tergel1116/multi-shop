"use client";

import { Send } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";

import { getPusherClient } from "@/lib/pusher-client";
import type { ChatConversationDTO, ChatMessageDTO } from "@/lib/types";

export function AdminChatConsole({
  conversations,
}: {
  conversations: ChatConversationDTO[];
}) {
  const { data: session } = useSession();
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? "");
  const [active, setActive] = useState<ChatConversationDTO | null>(null);
  const [body, setBody] = useState("");
  const selected = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedId),
    [conversations, selectedId],
  );

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    async function load() {
      const response = await fetch(`/api/admin/chats/${selectedId}`);
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as {
        conversation: ChatConversationDTO;
      };
      setActive(data.conversation);
    }

    load();
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const pusher = getPusherClient();
    const channel = pusher?.subscribe(`private-chat-${selectedId}`);
    channel?.bind("chat:message", (payload: { message: ChatMessageDTO }) => {
      if (payload.message.senderId === session?.user?.id) {
        return;
      }
      setActive((current) =>
        current
          ? { ...current, messages: [...(current.messages ?? []), payload.message] }
          : current,
      );
    });

    return () => {
      if (channel) {
        pusher?.unsubscribe(channel.name);
      }
    };
  }, [selectedId, session?.user?.id]);

  async function send() {
    if (!active || !body.trim()) {
      return;
    }

    const text = body.trim();
    setBody("");
    const response = await fetch("/api/chat/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: active.id, body: text }),
    });
    const data = (await response.json()) as { message?: ChatMessageDTO };
    if (data.message) {
      setActive((current) =>
        current
          ? { ...current, messages: [...(current.messages ?? []), data.message!] }
          : current,
      );
    }
  }

  return (
    <div className="grid min-h-[620px] overflow-hidden rounded-[8px] border border-black/10 bg-white lg:grid-cols-[320px_1fr]">
      <aside className="border-b border-black/10 lg:border-b-0 lg:border-r">
        {conversations.length === 0 ? (
          <p className="p-4 text-sm text-zinc-500">No chats yet.</p>
        ) : (
          conversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              onClick={() => setSelectedId(conversation.id)}
              className={`block w-full border-b border-black/10 p-4 text-left text-sm transition ${
                conversation.id === selectedId ? "bg-zinc-950 text-white" : "hover:bg-zinc-50"
              }`}
            >
              <span className="block font-semibold">{conversation.subject}</span>
              <span className="text-xs opacity-70">
                User {conversation.userId.slice(0, 8)}
              </span>
              {conversation.unreadForAdmin ? (
                <span className="mt-2 inline-flex rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                  {conversation.unreadForAdmin}
                </span>
              ) : null}
            </button>
          ))
        )}
      </aside>
      <section className="flex flex-col">
        <div className="border-b border-black/10 p-4">
          <h2 className="font-semibold text-zinc-950">
            {selected?.subject ?? "Conversation"}
          </h2>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#f8f5ef] p-4">
          {(active?.messages ?? []).map((message) => (
            <div
              key={message.id}
              className={`max-w-[72%] rounded-[8px] px-3 py-2 text-sm ${
                message.senderType === "admin"
                  ? "ml-auto bg-zinc-950 text-white"
                  : "bg-white text-zinc-800"
              }`}
            >
              {message.body}
            </div>
          ))}
        </div>
        <div className="flex gap-2 border-t border-black/10 p-3">
          <input
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className="h-11 flex-1 rounded-full border border-black/10 px-4 text-sm outline-none"
            placeholder="Reply..."
          />
          <button
            type="button"
            onClick={send}
            className="grid h-11 w-11 place-items-center rounded-full bg-zinc-950 text-white"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
