"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

/** The order succeeded, so whatever's left in this browser's basket for this site is now stale. */
export function ClearCartOnLoad({ slug }: { slug: string }) {
  const { clear } = useCart(slug);
  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);
  return null;
}
