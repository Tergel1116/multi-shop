/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";

import type { ProductDTO } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { useCart } from "./cart-provider";
import { useLocale } from "./locale-provider";

export function ProductCard({ product }: { product: ProductDTO }) {
  const cart = useCart();
  const { locale, t } = useLocale();
  const name = locale === "en" ? product.nameEn : product.nameMn;
  const description =
    locale === "en" ? product.descriptionEn : product.descriptionMn;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="group overflow-hidden rounded-[8px] border border-black/10 bg-white shadow-sm"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="aspect-[4/5] overflow-hidden bg-[#ece2d2]">
          <img
            src={product.images[0] ?? "/assets/products/fashion-placeholder.svg"}
            alt={name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      </Link>
      <div className="space-y-4 p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">
            {product.category}
          </p>
          <h3 className="mt-2 line-clamp-1 text-lg font-semibold text-zinc-950">
            {name}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600">
            {description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-zinc-950">
            {formatMoney(product.price, product.currency)}
          </span>
          <button
            type="button"
            onClick={() => cart.addItem(product)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <ShoppingBag className="h-4 w-4" />
            {t.addToCart}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
