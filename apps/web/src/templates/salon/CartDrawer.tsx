"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useState } from "react";
import { formatMoney } from "@glamsite/shared/format";
import type { useCart } from "@/lib/cart";
import { imageSources } from "../media";

export function CartDrawer({
  open,
  onOpenChange,
  cart,
  currency,
  businessSlug,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cart: ReturnType<typeof useCart>;
  currency: string;
  businessSlug: string;
}) {
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function checkout() {
    setError(null);
    setCheckingOut(true);
    try {
      const response = await fetch("/api/shop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: businessSlug,
          items: cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.url) {
        setError(data.error ?? "Couldn't start checkout. Please try again.");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Couldn't start checkout. Please try again.");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={() => onOpenChange(false)}>
      <div className="flex h-full w-full max-w-sm flex-col bg-white p-5" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-[family-name:var(--sl-heading)] text-lg font-semibold text-[var(--sl-ink)]">Your basket</h3>
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="text-[var(--sl-muted)] hover:text-[var(--sl-ink)]">
            ✕
          </button>
        </div>

        {cart.items.length === 0 ? (
          <p className="text-sm text-[var(--sl-muted)]">Your basket is empty.</p>
        ) : (
          <ul className="flex-1 space-y-4 overflow-y-auto">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-[var(--sl-accent-soft)]">
                  {item.thumbnailUrl ? <img {...imageSources(item.thumbnailUrl, 56)} alt="" decoding="async" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--sl-ink)]">{item.name}</p>
                  <p className="text-sm text-[var(--sl-muted)]">{formatMoney(item.priceCents, currency)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => cart.setQuantity(item.productId, item.quantity - 1)}
                    className="flex size-7 items-center justify-center rounded-full border border-[var(--sl-line)] text-[var(--sl-ink)]"
                  >
                    −
                  </button>
                  <span className="w-4 text-center text-sm">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => cart.setQuantity(item.productId, item.quantity + 1)}
                    className="flex size-7 items-center justify-center rounded-full border border-[var(--sl-line)] text-[var(--sl-ink)]"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 border-t border-[var(--sl-line)] pt-4">
          <div className="flex items-center justify-between text-sm font-medium text-[var(--sl-ink)]">
            <span>Subtotal</span>
            <span>{formatMoney(cart.subtotalCents, currency)}</span>
          </div>
          {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
          <button
            type="button"
            disabled={cart.items.length === 0 || checkingOut}
            onClick={checkout}
            className="mt-4 w-full rounded-full bg-[var(--sl-dark)] px-5 py-3 text-sm font-semibold text-[var(--sl-dark-ink)] disabled:opacity-50"
          >
            {checkingOut ? "Starting checkout…" : "Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
