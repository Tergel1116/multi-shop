import Link from "next/link";

import { requireAdmin } from "@/lib/auth/session";
import { listOrdersForAdmin } from "@/lib/data/orders";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = await listOrdersForAdmin();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Admin</p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">Orders</h1>
      </div>
      <div className="overflow-hidden rounded-[8px] border border-black/10 bg-white">
        {orders.length === 0 ? (
          <p className="p-5 text-sm text-zinc-500">No orders yet.</p>
        ) : (
          orders.map((order) => (
            <Link key={order.id} href={`/admin/orders/${order.id}`} className="grid gap-2 border-b border-black/10 p-4 transition hover:bg-zinc-50 sm:grid-cols-[1fr_180px_160px]">
              <span className="font-semibold">{order.orderNumber}</span>
              <span>{formatMoney(order.total, order.currency)}</span>
              <span className="text-sm text-zinc-500">{order.status}</span>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
