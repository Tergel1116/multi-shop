"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CartItem, ProductDTO } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (product: ProductDTO, variantId?: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const storageKey = "luxe-atelier-cart";

function itemKey(item: Pick<CartItem, "productId" | "variantId">) {
  return `${item.productId}:${item.variantId ?? "default"}`;
}

export function cartItemKey(item: Pick<CartItem, "productId" | "variantId">) {
  return itemKey(item);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const stored = window.localStorage.getItem(storageKey);
    if (!stored) {
      return [];
    }

    try {
      return JSON.parse(stored) as CartItem[];
    } catch {
      window.localStorage.removeItem(storageKey);
      return [];
    }
  });

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
      addItem(product, variantId) {
        const variant =
          product.variants.find((candidate) => candidate.id === variantId) ??
          product.variants[0];
        const nextItem: CartItem = {
          productId: product.id,
          variantId: variant?.id,
          slug: product.slug,
          nameMn: product.nameMn,
          nameEn: product.nameEn,
          image: product.images[0] ?? "/assets/products/fashion-placeholder.svg",
          price: product.price,
          currency: product.currency,
          size: variant?.size,
          color: variant?.color,
          quantity: 1,
        };
        const key = itemKey(nextItem);

        setItems((current) => {
          const existing = current.find((item) => itemKey(item) === key);

          if (!existing) {
            return [...current, nextItem];
          }

          return current.map((item) =>
            itemKey(item) === key
              ? { ...item, quantity: Math.min(item.quantity + 1, 20) }
              : item,
          );
        });
      },
      updateQuantity(key, quantity) {
        setItems((current) =>
          current
            .map((item) =>
              itemKey(item) === key
                ? { ...item, quantity: Math.max(1, Math.min(quantity, 20)) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        );
      },
      removeItem(key) {
        setItems((current) => current.filter((item) => itemKey(item) !== key));
      },
      clearCart() {
        setItems([]);
      },
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
