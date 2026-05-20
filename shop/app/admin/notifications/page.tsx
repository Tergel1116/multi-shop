import { requireAdmin } from "@/lib/auth/session";
import { listNotifications } from "@/lib/data/notifications";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const admin = await requireAdmin();
  const notifications = await listNotifications({ userId: admin.id, role: "admin" });

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Admin</p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">Notifications</h1>
      </div>
      <div className="space-y-3">
        {notifications.map((notification) => (
          <div key={notification.id} className="rounded-[8px] border border-black/10 bg-white p-4">
            <p className="font-semibold">{notification.titleMn}</p>
            <p className="mt-1 text-sm text-zinc-600">{notification.bodyMn}</p>
            <p className="mt-2 text-xs text-zinc-400">
              {new Date(notification.createdAt).toLocaleString("mn-MN")}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
