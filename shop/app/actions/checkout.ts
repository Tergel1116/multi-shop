"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { requireUser } from "@/lib/auth/session";
import { createOrder } from "@/lib/data/orders";

const checkoutSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  phone: z.string().min(6),
  address: z.string().min(8),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().optional(),
        slug: z.string(),
        nameMn: z.string(),
        nameEn: z.string(),
        image: z.string(),
        price: z.number(),
        currency: z.string(),
        size: z.string().optional(),
        color: z.string().optional(),
        quantity: z.number().int().min(1),
      }),
    )
    .min(1),
});

export async function checkoutAction(formData: FormData) {
  const user = await requireUser();
  const rawItems = String(formData.get("items") ?? "[]");
  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    note: formData.get("note"),
    items: JSON.parse(rawItems),
  });

  if (!parsed.success) {
    throw new Error("Invalid checkout data.");
  }

  const order = await createOrder({
    userId: user.id,
    ...parsed.data,
  });

  redirect(`/account/orders/${order.id}?created=1`);
}
