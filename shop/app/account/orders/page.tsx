import Link from "next/link";

import { requireUser } from "@/lib/auth/session";
import { listOrdersForUser } from "@/lib/data/orders";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const user = await requireUser();
  const orders = await listOrdersForUser(user.id);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          Account · Миний хэсэг
        </p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">
          Худалдан авалтын түүх
        </h1>
      </div>
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="rounded-[8px] border border-black/10 bg-white p-8 text-zinc-600">
            Захиалга хараахан байхгүй байна.
          </div>
        ) : (
          orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="grid gap-3 rounded-[8px] border border-black/10 bg-white p-5 transition hover:border-zinc-950 sm:grid-cols-[1fr_auto]"
            >
              <div>
                <p className="font-semibold text-zinc-950">{order.orderNumber}</p>
                <p className="mt-1 text-sm text-zinc-500">
                  {new Date(order.createdAt).toLocaleString("mn-MN")}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-semibold">{formatMoney(order.total, order.currency)}</p>
                <p className="mt-1 text-sm text-zinc-500">
                  {order.status} · {order.paymentStatus}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
