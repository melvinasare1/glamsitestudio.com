"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";
import { clearCheckout } from "@/lib/checkout-storage";

/** The order succeeded, so this browser's basket and checkout details for this site are now stale. */
export function ClearCartOnLoad({ slug }: { slug: string }) {
  const { clear } = useCart(slug);
  useEffect(() => {
    clear();
    clearCheckout(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);
  return null;
}
