import { AdminChatConsole } from "@/components/admin/admin-chat-console";
import { requireAdmin } from "@/lib/auth/session";
import { listConversations } from "@/lib/data/chat";

export const dynamic = "force-dynamic";

export default async function AdminChatsPage() {
  await requireAdmin();
  const conversations = await listConversations();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Admin</p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">Live chats</h1>
      </div>
      <AdminChatConsole conversations={conversations} />
    </main>
  );
}
