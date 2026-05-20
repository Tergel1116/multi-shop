"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth/session";
import { archiveProduct, upsertProduct } from "@/lib/data/products";
import { parseList } from "@/lib/utils";

const productSchema = z.object({
  id: z.string().optional(),
  nameMn: z.string().min(2),
  nameEn: z.string().min(2),
  slug: z.string().optional(),
  descriptionMn: z.string().min(10),
  descriptionEn: z.string().min(10),
  price: z.coerce.number().int().positive(),
  category: z.string().min(2),
  images: z.array(z.string().min(1)).min(1),
  status: z.enum(["draft", "active", "archived"]),
  featured: z.boolean(),
  stock: z.coerce.number().int().min(0),
  variants: z.array(
    z.object({
      size: z.string().min(1),
      color: z.string().min(1),
      stock: z.coerce.number().int().min(0),
      sku: z.string().optional(),
    }),
  ),
});

export async function saveProductAction(formData: FormData) {
  const admin = await requireAdmin();
  const variantRows = parseList(formData.get("variants")).map((row) => {
    const [size, color, stock, sku] = row.split(":").map((part) => part.trim());
    return {
      size,
      color,
      stock: Number(stock ?? 0),
      sku,
    };
  });

  const parsed = productSchema.safeParse({
    id: String(formData.get("id") ?? "") || undefined,
    nameMn: formData.get("nameMn"),
    nameEn: formData.get("nameEn"),
    slug: String(formData.get("slug") ?? "") || undefined,
    descriptionMn: formData.get("descriptionMn"),
    descriptionEn: formData.get("descriptionEn"),
    price: formData.get("price"),
    category: formData.get("category"),
    images: parseList(formData.get("images")),
    status: formData.get("status") ?? "active",
    featured: formData.get("featured") === "on",
    stock: formData.get("stock"),
    variants: variantRows,
  });

  if (!parsed.success) {
    throw new Error("Invalid product data.");
  }

  await upsertProduct({
    ...parsed.data,
    adminId: admin.id,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function archiveProductAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");

  if (!id) {
    throw new Error("Missing product id.");
  }

  await archiveProduct(id, admin.id);
  revalidatePath("/products");
  revalidatePath("/admin/products");
}
