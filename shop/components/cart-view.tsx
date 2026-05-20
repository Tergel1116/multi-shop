/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { cartItemKey, useCart } from "./cart-provider";
import { useLocale } from "./locale-provider";
import { formatMoney } from "@/lib/utils";

export function CartView() {
  const cart = useCart();
  const { locale, t } = useLocale();
  const shipping = cart.subtotal >= 300000 || cart.subtotal === 0 ? 0 : 15000;
  const total = cart.subtotal + shipping;

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          {locale === "en" ? "Shopping bag" : "Худалдан авалт"}
        </p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">{t.cart}</h1>
      </div>
      {cart.items.length === 0 ? (
        <div className="rounded-[8px] border border-black/10 bg-white p-8 text-center">
          <p className="text-zinc-600">
            {locale === "en" ? "Your cart is empty." : "Таны сагс хоосон байна."}
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white"
          >
            {t.navProducts}
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {cart.items.map((item) => {
              const key = cartItemKey(item);
              return (
                <div
                  key={key}
                  className="grid grid-cols-[92px_1fr] gap-4 rounded-[8px] border border-black/10 bg-white p-3 sm:grid-cols-[120px_1fr_auto]"
                >
                  <img
                    src={item.image}
                    alt={locale === "en" ? item.nameEn : item.nameMn}
                    className="aspect-[4/5] rounded-[6px] object-cover"
                  />
                  <div className="space-y-2">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-semibold text-zinc-950"
                    >
                      {locale === "en" ? item.nameEn : item.nameMn}
                    </Link>
                    <p className="text-sm text-zinc-500">
                      {[item.size, item.color].filter(Boolean).join(" · ")}
                    </p>
                    <p className="font-semibold">
                      {formatMoney(item.price, item.currency)}
                    </p>
                    <div className="inline-flex items-center rounded-full border border-black/10">
                      <button
                        type="button"
                        className="grid h-9 w-9 place-items-center"
                        onClick={() => cart.updateQuantity(key, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="grid h-9 w-9 place-items-center"
                        onClick={() => cart.updateQuantity(key, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="self-start justify-self-end rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
                    onClick={() => cart.removeItem(key)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
          <aside className="h-fit rounded-[8px] border border-black/10 bg-white p-5">
            <h2 className="text-lg font-semibold text-zinc-950">
              {locale === "en" ? "Order summary" : "Захиалгын дүн"}
            </h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>{locale === "en" ? "Subtotal" : "Барааны дүн"}</span>
                <span>{formatMoney(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>{locale === "en" ? "Shipping" : "Хүргэлт"}</span>
                <span>{shipping === 0 ? "Free" : formatMoney(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-black/10 pt-4 text-base font-bold">
                <span>{locale === "en" ? "Total" : "Нийт"}</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-zinc-950 text-sm font-bold text-white"
            >
              {t.checkout}
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
