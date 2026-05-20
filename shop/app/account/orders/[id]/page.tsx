/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { getOrderById } from "@/lib/data/orders";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const order = await getOrderById(id, user.id);

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          {order.orderNumber}
        </p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">
          Захиалгын дэлгэрэнгүй
        </h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="grid grid-cols-[84px_1fr_auto] gap-4 rounded-[8px] border border-black/10 bg-white p-3">
              <img src={item.image} alt={item.productName} className="aspect-[4/5] rounded-[6px] object-cover" />
              <div>
                <p className="font-semibold">{item.productName}</p>
                <p className="mt-1 text-sm text-zinc-500">
                  {[item.size, item.color].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-zinc-500">x {item.quantity}</p>
              </div>
              <p className="font-semibold">{formatMoney(item.total)}</p>
            </div>
          ))}
        </div>
        <aside className="h-fit rounded-[8px] border border-black/10 bg-white p-5">
          <h2 className="font-semibold text-zinc-950">Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Status</span>
              <span>{order.status}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment</span>
              <span>{order.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{formatMoney(order.shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-black/10 pt-3 font-bold">
              <span>Total</span>
              <span>{formatMoney(order.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
