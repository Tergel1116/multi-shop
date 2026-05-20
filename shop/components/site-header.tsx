"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Menu, ShoppingBag, UserRound } from "lucide-react";
import { useState } from "react";

import { useCart } from "./cart-provider";
import { useLocale } from "./locale-provider";
import { NotificationBell } from "./notification-bell";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { data: session, status } = useSession();
  const cart = useCart();
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const user = session?.user;

  const nav = [
    { href: "/products", label: t.navProducts },
    { href: "/account/orders", label: t.navOrders, auth: true },
    { href: "/admin", label: t.navAdmin, admin: true },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#f8f5ef]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-zinc-950 text-sm font-semibold text-white">
            LA
          </span>
          <span className="font-serif text-xl text-zinc-950">{t.brand}</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-700 md:flex">
          {nav.map((item) => {
            if (item.auth && !user) {
              return null;
            }
            if (item.admin && user?.role !== "admin") {
              return null;
            }

            return (
              <Link key={item.href} href={item.href} className="hover:text-zinc-950">
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === "mn" ? "en" : "mn")}
            className="h-10 rounded-full border border-black/10 bg-white/70 px-3 text-xs font-bold text-zinc-800 transition hover:bg-white"
          >
            {locale === "mn" ? "MN" : "EN"}
          </button>
          <NotificationBell userId={user?.id} role={user?.role} />
          <Link
            href="/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-zinc-900 shadow-sm transition hover:bg-white"
            aria-label={t.cart}
          >
            <ShoppingBag className="h-4 w-4" />
            <span
              className={cn(
                "absolute -right-1 -top-1 min-w-5 rounded-full bg-zinc-950 px-1.5 py-0.5 text-center text-[10px] font-bold text-white",
                cart.count === 0 && "hidden",
              )}
            >
              {cart.count}
            </span>
          </Link>
          {status !== "loading" && user ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="hidden h-10 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 sm:inline-flex sm:items-center"
            >
              {t.signOut}
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 sm:inline-flex"
            >
              <UserRound className="h-4 w-4" />
              {t.signIn}
            </Link>
          )}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Menu"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-black/10 bg-[#f8f5ef] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold">
            {nav.map((item) => {
              if (item.auth && !user) {
                return null;
              }
              if (item.admin && user?.role !== "admin") {
                return null;
              }
              return (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              );
            })}
            {user ? (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-left"
              >
                {t.signOut}
              </button>
            ) : (
              <Link href="/login">{t.signIn}</Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
