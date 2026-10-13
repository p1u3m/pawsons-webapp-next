"use client";

import { useSyncExternalStore } from "react";
import {
  addToCart,
  cartCount,
  parseCart,
  removeFromCart,
  serializeCart,
  setQuantity,
  type CartItem,
} from "./cart";

// The cart lives in the browser: slugs and quantities only. Prices always come from the database.
const KEY = "pawsons-cart-v1";
const EMPTY: CartItem[] = [];
let items: CartItem[] | null = null;
const listeners = new Set<() => void>();

function load(): CartItem[] {
  if (items === null) {
    items = EMPTY;
    try {
      const raw = window.localStorage.getItem(KEY);
      const parsed = parseCart(raw ? JSON.parse(raw) : null);
      if (parsed.length > 0) items = parsed;
    } catch {
      // Storage blocked or the saved text is broken: start with an empty cart.
    }
  }
  return items;
}

function commit(next: CartItem[]) {
  items = next.length > 0 ? next : EMPTY;
  try {
    window.localStorage.setItem(KEY, serializeCart(items));
  } catch {
    // Private mode: the cart still works until the tab closes.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      items = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const current = useSyncExternalStore(subscribe, load, () => EMPTY);
  return {
    items: current,
    count: cartCount(current),
    add: (slug: string, quantity: number) => commit(addToCart(load(), slug, quantity)),
    setQty: (slug: string, quantity: number) => commit(setQuantity(load(), slug, quantity)),
    remove: (slug: string) => commit(removeFromCart(load(), slug)),
    clear: () => commit(EMPTY),
  };
}

/** False while the server-rendered page is hydrating, true after: the cart is not known before that. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
