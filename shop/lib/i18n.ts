import type { Locale } from "./types";

export const locales: Locale[] = ["mn", "en"];

export const dictionaries = {
  mn: {
    brand: "Luxe Atelier",
    navProducts: "Бараа",
    navOrders: "Миний захиалга",
    navAdmin: "Админ",
    signIn: "Нэвтрэх",
    signOut: "Гарах",
    cart: "Сагс",
    addToCart: "Сагсанд хийх",
    checkout: "Төлбөр төлөх",
    contactAdmin: "Админтай холбогдох",
    chatbotPlaceholder: "Дэлгүүрийн талаар асуу...",
  },
  en: {
    brand: "Luxe Atelier",
    navProducts: "Products",
    navOrders: "My orders",
    navAdmin: "Admin",
    signIn: "Sign in",
    signOut: "Sign out",
    cart: "Cart",
    addToCart: "Add to cart",
    checkout: "Checkout",
    contactAdmin: "Contact admin",
    chatbotPlaceholder: "Ask about the store...",
  },
} satisfies Record<Locale, Record<string, string>>;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.mn;
}

export function pickLocale(value?: string | null): Locale {
  return value === "en" ? "en" : "mn";
}

export function localized(locale: Locale, mn: string, en: string) {
  return locale === "en" ? en : mn;
}
