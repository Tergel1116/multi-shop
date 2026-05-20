import { notFound } from "next/navigation";

import { updateOrderStatusAction } from "@/app/actions/orders";
import { requireAdmin } from "@/lib/auth/session";
import { getOrderById } from "@/lib/data/orders";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          Admin order
        </p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">
          {order.orderNumber}
        </h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="rounded-[8px] border border-black/10 bg-white p-4">
              <p className="font-semibold">{item.productName}</p>
              <p className="mt-1 text-sm text-zinc-500">
                x {item.quantity} · {formatMoney(item.total)}
              </p>
            </div>
          ))}
        </div>
        <aside className="h-fit rounded-[8px] border border-black/10 bg-white p-5">
          <p className="font-semibold">{order.customerName}</p>
          <p className="mt-1 text-sm text-zinc-500">{order.customerEmail}</p>
          <p className="mt-1 text-sm text-zinc-500">{order.phone}</p>
          <p className="mt-4 text-sm">{order.address}</p>
          <p className="mt-4 text-xl font-bold">{formatMoney(order.total)}</p>
          <form action={updateOrderStatusAction} className="mt-5 space-y-3">
            <input type="hidden" name="orderId" value={order.id} />
            <select name="status" defaultValue={order.status} className="h-11 w-full rounded-[8px] border border-black/10 px-3">
              {["pending", "paid", "processing", "shipped", "delivered", "cancelled"].map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <button type="submit" className="h-11 w-full rounded-full bg-zinc-950 text-sm font-bold text-white">
              Update status
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
