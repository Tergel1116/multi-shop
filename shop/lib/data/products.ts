import "server-only";

import { and, desc, eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";

import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { seedProducts } from "@/lib/data/seed";
import type { ProductDTO, ProductStatus } from "@/lib/types";
import { slugify } from "@/lib/utils";

function normalizeProduct(
  product: typeof schema.products.$inferSelect,
  variants: (typeof schema.productVariants.$inferSelect)[] = [],
): ProductDTO {
  return {
    id: product.id,
    slug: product.slug,
    nameMn: product.nameMn,
    nameEn: product.nameEn,
    descriptionMn: product.descriptionMn,
    descriptionEn: product.descriptionEn,
    price: product.price,
    currency: product.currency,
    category: product.category,
    images: product.images,
    status: product.status,
    featured: product.featured,
    stock: product.stock,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    variants: variants.map((variant) => ({
      id: variant.id,
      productId: variant.productId,
      size: variant.size,
      color: variant.color,
      stock: variant.stock,
      sku: variant.sku,
    })),
  };
}

export async function listProducts(options?: {
  includeDrafts?: boolean;
  featuredOnly?: boolean;
}) {
  if (!isDatabaseConfigured) {
    return seedProducts.filter((product) => {
      if (!options?.includeDrafts && product.status !== "active") {
        return false;
      }

      if (options?.featuredOnly && !product.featured) {
        return false;
      }

      return true;
    });
  }

  const db = getDb();
  const filters = [];

  if (!options?.includeDrafts) {
    filters.push(eq(schema.products.status, "active"));
  }

  if (options?.featuredOnly) {
    filters.push(eq(schema.products.featured, true));
  }

  const products = await db
    .select()
    .from(schema.products)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(schema.products.createdAt));

  if (products.length === 0) {
    return [];
  }

  const variants = await db
    .select()
    .from(schema.productVariants)
    .where(
      inArray(
        schema.productVariants.productId,
        products.map((product) => product.id),
      ),
    );

  return products.map((product) =>
    normalizeProduct(
      product,
      variants.filter((variant) => variant.productId === product.id),
    ),
  );
}

export async function getProductBySlug(slug: string, includeDrafts = false) {
  if (!isDatabaseConfigured) {
    return (
      seedProducts.find(
        (product) =>
          product.slug === slug && (includeDrafts || product.status === "active"),
      ) ?? null
    );
  }

  const db = getDb();
  const [product] = await db
    .select()
    .from(schema.products)
    .where(
      includeDrafts
        ? eq(schema.products.slug, slug)
        : and(eq(schema.products.slug, slug), eq(schema.products.status, "active")),
    )
    .limit(1);

  if (!product) {
    return null;
  }

  const variants = await db
    .select()
    .from(schema.productVariants)
    .where(eq(schema.productVariants.productId, product.id));

  return normalizeProduct(product, variants);
}

export async function getProductById(id: string) {
  if (!isDatabaseConfigured) {
    return seedProducts.find((product) => product.id === id) ?? null;
  }

  const db = getDb();
  const [product] = await db
    .select()
    .from(schema.products)
    .where(eq(schema.products.id, id))
    .limit(1);

  if (!product) {
    return null;
  }

  const variants = await db
    .select()
    .from(schema.productVariants)
    .where(eq(schema.productVariants.productId, product.id));

  return normalizeProduct(product, variants);
}

export async function upsertProduct(input: {
  id?: string;
  nameMn: string;
  nameEn: string;
  slug?: string;
  descriptionMn: string;
  descriptionEn: string;
  price: number;
  category: string;
  images: string[];
  status: ProductStatus;
  featured: boolean;
  stock: number;
  variants: Array<{
    id?: string;
    size: string;
    color: string;
    stock: number;
    sku?: string;
  }>;
  adminId: string;
}) {
  const db = getDb();
  const id = input.id ?? nanoid();
  const slug = input.slug ? slugify(input.slug) : slugify(input.nameEn);
  const now = new Date();

  if (input.id) {
    await db
      .update(schema.products)
      .set({
        slug,
        nameMn: input.nameMn,
        nameEn: input.nameEn,
        descriptionMn: input.descriptionMn,
        descriptionEn: input.descriptionEn,
        price: input.price,
        category: input.category,
        images: input.images,
        status: input.status,
        featured: input.featured,
        stock: input.stock,
        updatedById: input.adminId,
        updatedAt: now,
      })
      .where(eq(schema.products.id, input.id));

    await db
      .delete(schema.productVariants)
      .where(eq(schema.productVariants.productId, input.id));
  } else {
    await db.insert(schema.products).values({
      id,
      slug,
      nameMn: input.nameMn,
      nameEn: input.nameEn,
      descriptionMn: input.descriptionMn,
      descriptionEn: input.descriptionEn,
      price: input.price,
      category: input.category,
      images: input.images,
      status: input.status,
      featured: input.featured,
      stock: input.stock,
      createdById: input.adminId,
      updatedById: input.adminId,
    });
  }

  if (input.variants.length) {
    await db.insert(schema.productVariants).values(
      input.variants.map((variant) => ({
        id: variant.id ?? nanoid(),
        productId: id,
        size: variant.size,
        color: variant.color,
        stock: variant.stock,
        sku: variant.sku,
      })),
    );
  }

  return getProductById(id);
}

export async function archiveProduct(id: string, adminId: string) {
  const db = getDb();

  await db
    .update(schema.products)
    .set({
      status: "archived",
      updatedById: adminId,
      updatedAt: new Date(),
    })
    .where(eq(schema.products.id, id));
}
