import Link from "next/link";
import { MessageCircle, Package, ShoppingBag, Bell } from "lucide-react";

import { requireAdmin } from "@/lib/auth/session";
import { listConversations } from "@/lib/data/chat";
import { listNotifications } from "@/lib/data/notifications";
import { listOrdersForAdmin } from "@/lib/data/orders";
import { listProducts } from "@/lib/data/products";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const [products, orders, conversations, notifications] = await Promise.all([
    listProducts({ includeDrafts: true }),
    listOrdersForAdmin(),
    listConversations(),
    listNotifications({ userId: admin.id, role: "admin" }),
  ]);
  const cards = [
    { href: "/admin/products", label: "Products", value: products.length, Icon: Package },
    { href: "/admin/orders", label: "Orders", value: orders.length, Icon: ShoppingBag },
    { href: "/admin/chats", label: "Chats", value: conversations.length, Icon: MessageCircle },
    {
      href: "/admin/notifications",
      label: "Unread",
      value: notifications.filter((item) => !item.readAt).length,
      Icon: Bell,
    },
  ];

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          Admin dashboard
        </p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">
          Store operations
        </h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {cards.map(({ href, label, value, Icon }) => (
          <Link key={href} href={href} className="rounded-[8px] border border-black/10 bg-white p-5 transition hover:border-zinc-950">
            <Icon className="h-5 w-5" />
            <p className="mt-4 text-3xl font-semibold">{value}</p>
            <p className="mt-1 text-sm text-zinc-500">{label}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
