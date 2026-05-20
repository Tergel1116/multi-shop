"use client";

import { checkoutAction } from "@/app/actions/checkout";
import { useCart } from "./cart-provider";
import { useLocale } from "./locale-provider";
import { formatMoney } from "@/lib/utils";

export function CheckoutForm({ userEmail }: { userEmail?: string | null }) {
  const cart = useCart();
  const { locale } = useLocale();
  const itemsJson = JSON.stringify(cart.items);

  const shipping = cart.subtotal >= 300000 || cart.subtotal === 0 ? 0 : 15000;
  const total = cart.subtotal + shipping;

  return (
    <form action={checkoutAction} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="items" value={itemsJson} />
      <div className="rounded-[8px] border border-black/10 bg-white p-5">
        <h2 className="text-xl font-semibold text-zinc-950">
          {locale === "en" ? "Delivery information" : "Хүргэлтийн мэдээлэл"}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-semibold text-zinc-700">
            {locale === "en" ? "Name" : "Нэр"}
            <input
              name="customerName"
              required
              className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-zinc-700">
            Email
            <input
              name="customerEmail"
              type="email"
              defaultValue={userEmail ?? ""}
              required
              className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-zinc-700">
            {locale === "en" ? "Phone" : "Утас"}
            <input
              name="phone"
              required
              className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-zinc-700 sm:col-span-2">
            {locale === "en" ? "Address" : "Хаяг"}
            <input
              name="address"
              required
              className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
            />
          </label>
          <label className="space-y-2 text-sm font-semibold text-zinc-700 sm:col-span-2">
            {locale === "en" ? "Note" : "Нэмэлт тэмдэглэл"}
            <textarea
              name="note"
              rows={4}
              className="w-full rounded-[8px] border border-black/10 p-3 font-normal outline-none focus:border-zinc-950"
            />
          </label>
        </div>
      </div>
      <aside className="h-fit rounded-[8px] border border-black/10 bg-white p-5">
        <h2 className="text-lg font-semibold text-zinc-950">
          {locale === "en" ? "Example payment" : "Жишээ төлбөр"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {locale === "en"
            ? "This MVP creates a QPay-ready example payment record."
            : "Энэ MVP нь QPay холбоход бэлэн жишээ төлбөрийн бичлэг үүсгэнэ."}
        </p>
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
        <button
          type="submit"
          disabled={!cart.items.length}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-zinc-950 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-zinc-300"
        >
          {locale === "en" ? "Place order" : "Захиалга баталгаажуулах"}
        </button>
      </aside>
    </form>
  );
}
