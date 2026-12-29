"use client";

import { useCallback, useEffect, useState } from "react";
import { MAX_ITEM_QUANTITY } from "@glamsite/shared/checkout";

export type CartItem = {
  productId: string;
  name: string;
  priceCents: number;
  thumbnailUrl: string;
  quantity: number;
};

type Cart = { items: CartItem[] };

const EMPTY: Cart = { items: [] };

/** Cart storage is scoped per business slug, so one site's cart never leaks into another's checkout. */
function storageKey(slug: string): string {
  return `glamsite-cart:${slug}`;
}

function readCart(slug: string): Cart {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.items) ? parsed : EMPTY;
  } catch {
    return EMPTY;
  }
}

function writeCart(slug: string, cart: Cart): void {
  try {
    localStorage.setItem(storageKey(slug), JSON.stringify(cart));
  } catch {
    // Private browsing or a full quota: the cart just won't persist across reloads.
  }
}

/** A business-scoped cart backed by localStorage. Not shared state across tabs beyond the storage event. */
export function useCart(slug: string) {
  const [cart, setCart] = useState<Cart>(EMPTY);
  // False until this browser's saved basket has been read, so a page can tell "empty" from "not loaded yet".
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(readCart(slug));
    setReady(true);
    function onStorage(event: StorageEvent) {
      if (event.key === storageKey(slug)) setCart(readCart(slug));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [slug]);

  const update = useCallback(
    (next: Cart) => {
      setCart(next);
      writeCart(slug, next);
    },
    [slug]
  );

  const add = useCallback(
    (item: Omit<CartItem, "quantity">) => {
      setCart((prev) => {
        const existing = prev.items.find((row) => row.productId === item.productId);
        const items = existing
          ? prev.items.map((row) => (row.productId === item.productId ? { ...row, quantity: Math.min(MAX_ITEM_QUANTITY, row.quantity + 1) } : row))
          : [...prev.items, { ...item, quantity: 1 }];
        const next = { items };
        writeCart(slug, next);
        return next;
      });
    },
    [slug]
  );

  const setQuantity = useCallback(
    (productId: string, quantity: number) => {
      setCart((prev) => {
        const items =
          quantity <= 0
            ? prev.items.filter((row) => row.productId !== productId)
            : prev.items.map((row) => (row.productId === productId ? { ...row, quantity: Math.min(MAX_ITEM_QUANTITY, quantity) } : row));
        const next = { items };
        writeCart(slug, next);
        return next;
      });
    },
    [slug]
  );

  const clear = useCallback(() => update(EMPTY), [update]);

  const subtotalCents = cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);

  return { items: cart.items, ready, add, setQuantity, clear, subtotalCents };
}
