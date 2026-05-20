"use client";

import { useMemo, useState } from "react";
import { ShoppingBag } from "lucide-react";

import type { ProductDTO } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { useCart } from "./cart-provider";
import { useLocale } from "./locale-provider";

export function ProductPurchasePanel({ product }: { product: ProductDTO }) {
  const cart = useCart();
  const { locale, t } = useLocale();
  const [variantId, setVariantId] = useState(product.variants[0]?.id);
  const variant = useMemo(
    () => product.variants.find((item) => item.id === variantId),
    [product.variants, variantId],
  );
  const name = locale === "en" ? product.nameEn : product.nameMn;
  const description =
    locale === "en" ? product.descriptionEn : product.descriptionMn;

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          {product.category}
        </p>
        <h1 className="mt-4 font-serif text-4xl text-zinc-950 sm:text-6xl">
          {name}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-600">
          {description}
        </p>
      </div>
      <div className="text-2xl font-semibold text-zinc-950">
        {formatMoney(product.price, product.currency)}
      </div>
      {product.variants.length ? (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-zinc-800">
            {locale === "en" ? "Size and color" : "Размер, өнгө"}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setVariantId(item.id)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  item.id === variantId
                    ? "border-zinc-950 bg-zinc-950 text-white"
                    : "border-black/10 bg-white text-zinc-700 hover:border-zinc-950"
                }`}
              >
                {item.size} · {item.color}
              </button>
            ))}
          </div>
          <p className="text-sm text-zinc-500">
            {locale === "en" ? "Stock" : "Үлдэгдэл"}: {variant?.stock ?? product.stock}
          </p>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => cart.addItem(product, variantId)}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-bold text-white transition hover:bg-zinc-800"
      >
        <ShoppingBag className="h-4 w-4" />
        {t.addToCart}
      </button>
    </div>
  );
}
