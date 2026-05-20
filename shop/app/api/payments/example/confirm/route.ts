import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { createNotification } from "@/lib/data/notifications";
import { mapProviderStatus } from "@/lib/services/payment";
import { triggerRealtime } from "@/lib/services/realtime";

export async function GET(request: Request) {
  if (!isDatabaseConfigured) {
    return NextResponse.redirect(new URL("/account/orders?payment=demo", request.url));
  }

  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");
  const status = mapProviderStatus(url.searchParams.get("status") ?? "succeeded");

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const db = getDb();
  await db
    .update(schema.payments)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.payments.orderId, orderId));

  const [order] = await db
    .update(schema.orders)
    .set({
      paymentStatus: status,
      status: status === "succeeded" ? "paid" : "pending",
      updatedAt: new Date(),
    })
    .where(eq(schema.orders.id, orderId))
    .returning();

  if (order) {
    await Promise.all([
      createNotification({
        recipientId: order.userId,
        type: "payment",
        titleMn: "Төлбөрийн төлөв шинэчлэгдлээ",
        titleEn: "Payment updated",
        bodyMn: `${order.orderNumber} захиалгын төлбөр: ${status}`,
        bodyEn: `Payment for ${order.orderNumber}: ${status}`,
        href: `/account/orders/${order.id}`,
      }),
      triggerRealtime(`private-user-${order.userId}`, "payment:updated", { order }),
      triggerRealtime("private-role-admin", "payment:updated", { order }),
    ]);
  }

  return NextResponse.redirect(
    new URL(`/account/orders/${orderId}?payment=${status}`, request.url),
  );
}
