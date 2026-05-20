import "server-only";

import { desc, eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";

import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { getProductById } from "@/lib/data/products";
import { createNotification } from "@/lib/data/notifications";
import { sendOrderEmails } from "@/lib/services/email";
import { createPayment } from "@/lib/services/payment";
import { triggerRealtime } from "@/lib/services/realtime";
import type { CartItem, OrderDTO, OrderItemDTO, OrderStatus } from "@/lib/types";

function mapOrder(
  order: typeof schema.orders.$inferSelect,
  items: (typeof schema.orderItems.$inferSelect)[] = [],
): OrderDTO {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    currency: order.currency,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    phone: order.phone,
    address: order.address,
    note: order.note,
    createdAt: order.createdAt,
    items: items.map((item) => ({
      id: item.id,
      orderId: item.orderId,
      productId: item.productId,
      productName: item.productName,
      image: item.image,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.total,
    })),
  };
}

export async function createOrder(input: {
  userId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  note?: string;
  items: CartItem[];
}) {
  if (!isDatabaseConfigured) {
    throw new Error("DATABASE_URL is required to create orders.");
  }

  const db = getDb();
  const resolvedItems: OrderItemDTO[] = [];

  for (const item of input.items) {
    const product = await getProductById(item.productId);

    if (!product || product.status !== "active") {
      throw new Error(`Product ${item.productId} is not available.`);
    }

    const quantity = Math.max(1, Math.min(item.quantity, 20));
    const productName = product.nameMn || product.nameEn;
    const total = product.price * quantity;

    resolvedItems.push({
      id: nanoid(),
      orderId: "",
      productId: product.id,
      productName,
      image: product.images[0] ?? "/assets/products/fashion-placeholder.svg",
      size: item.size,
      color: item.color,
      quantity,
      unitPrice: product.price,
      total,
    });
  }

  if (resolvedItems.length === 0) {
    throw new Error("Cart is empty.");
  }

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.total, 0);
  const shipping = subtotal >= 300000 ? 0 : 15000;
  const total = subtotal + shipping;
  const orderId = nanoid();
  const orderNumber = `LAT-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`;

  const [order] = await db
    .insert(schema.orders)
    .values({
      id: orderId,
      orderNumber,
      userId: input.userId,
      subtotal,
      shipping,
      total,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      phone: input.phone,
      address: input.address,
      note: input.note,
    })
    .returning();

  const insertedItems = await db
    .insert(schema.orderItems)
    .values(
      resolvedItems.map((item) => ({
        ...item,
        orderId,
      })),
    )
    .returning();

  const payment = await createPayment({
    orderId,
    orderNumber,
    amount: total,
    currency: order.currency,
  });

  await db.insert(schema.payments).values({
    id: nanoid(),
    orderId,
    provider: payment.provider,
    providerPaymentId: payment.providerPaymentId,
    status: payment.status,
    amount: total,
    currency: order.currency,
    checkoutUrl: payment.checkoutUrl,
    raw: payment.raw,
  });

  const dto = mapOrder(order, insertedItems);

  await Promise.all([
    createNotification({
      recipientId: input.userId,
      type: "order",
      titleMn: "Захиалга бүртгэгдлээ",
      titleEn: "Order received",
      bodyMn: `${orderNumber} дугаартай захиалга амжилттай үүслээ.`,
      bodyEn: `Order ${orderNumber} has been created.`,
      href: `/account/orders/${orderId}`,
    }),
    createNotification({
      recipientRole: "admin",
      type: "order",
      titleMn: "Шинэ захиалга",
      titleEn: "New order",
      bodyMn: `${input.customerName} ${total.toLocaleString("mn-MN")} MNT захиалга хийлээ.`,
      bodyEn: `${input.customerName} placed an order for ${total.toLocaleString("mn-MN")} MNT.`,
      href: `/admin/orders/${orderId}`,
    }),
    sendOrderEmails(dto),
    triggerRealtime("private-role-admin", "order:new", { order: dto }),
    triggerRealtime(`private-user-${input.userId}`, "order:new", { order: dto }),
  ]);

  return dto;
}

export async function listOrdersForUser(userId: string) {
  if (!isDatabaseConfigured) {
    return [];
  }

  const db = getDb();
  const orders = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.userId, userId))
    .orderBy(desc(schema.orders.createdAt));

  if (!orders.length) {
    return [];
  }

  const items = await db
    .select()
    .from(schema.orderItems)
    .where(
      inArray(
        schema.orderItems.orderId,
        orders.map((order) => order.id),
      ),
    );

  return orders.map((order) =>
    mapOrder(
      order,
      items.filter((item) => item.orderId === order.id),
    ),
  );
}

export async function listOrdersForAdmin() {
  if (!isDatabaseConfigured) {
    return [];
  }

  const db = getDb();
  const orders = await db
    .select()
    .from(schema.orders)
    .orderBy(desc(schema.orders.createdAt))
    .limit(100);

  if (!orders.length) {
    return [];
  }

  const items = await db
    .select()
    .from(schema.orderItems)
    .where(
      inArray(
        schema.orderItems.orderId,
        orders.map((order) => order.id),
      ),
    );

  return orders.map((order) =>
    mapOrder(
      order,
      items.filter((item) => item.orderId === order.id),
    ),
  );
}

export async function getOrderById(orderId: string, userId?: string) {
  if (!isDatabaseConfigured) {
    return null;
  }

  const db = getDb();
  const [order] = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.id, orderId))
    .limit(1);

  if (!order || (userId && order.userId !== userId)) {
    return null;
  }

  const items = await db
    .select()
    .from(schema.orderItems)
    .where(eq(schema.orderItems.orderId, orderId));

  return mapOrder(order, items);
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  if (!isDatabaseConfigured) {
    return null;
  }

  const db = getDb();
  const [order] = await db
    .update(schema.orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.orders.id, orderId))
    .returning();

  if (!order) {
    return null;
  }

  await triggerRealtime(`private-user-${order.userId}`, "order:updated", { order });
  return order;
}
