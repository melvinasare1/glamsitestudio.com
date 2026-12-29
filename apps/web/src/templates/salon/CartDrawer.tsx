"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { X } from "lucide-react";
import { formatMoney } from "@glamsite/shared/format";
import type { useCart } from "@/lib/cart";
import { imageSources } from "../media";
import { Modal } from "./Modal";

/** The basket, leading to the shared checkout page. Hair Studio uses this too, so it only reads the --sl-* colours both set. */
export function CartDrawer({
  open,
  onOpenChange,
  cart,
  currency,
  checkoutHref,
  demo = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cart: ReturnType<typeof useCart>;
  currency: string;
  /** The site's checkout page: sitePath(slug, "/shop/checkout"). */
  checkoutHref: string;
  /** A template preview: the basket works, but there is no business to pay. */
  demo?: boolean;
}) {
  if (!open) return null;

  return (
    <Modal labelledBy="sl-basket-title" onClose={() => onOpenChange(false)}>
      <div className="flex h-full flex-col p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 id="sl-basket-title" className="font-[family-name:var(--sl-heading)] text-2xl font-semibold text-[var(--sl-ink)]">Your basket</h3>
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close basket" className="-mr-2 flex size-11 items-center justify-center">
            <X className="size-6" aria-hidden />
          </button>
        </div>

        {cart.items.length === 0 ? (
          <p className="flex-1 text-[var(--sl-muted)]">Your basket is empty.</p>
        ) : (
          <ul className="flex-1 space-y-4 overflow-y-auto">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <div className="size-14 shrink-0 overflow-hidden bg-[var(--sl-accent-soft)]">
                  {item.thumbnailUrl ? <img {...imageSources(item.thumbnailUrl, 56)} alt="" decoding="async" className="h-full w-full object-cover object-top" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-medium leading-snug text-[var(--sl-ink)]">{item.name}</p>
                  <p className="text-sm text-[var(--sl-muted)]">{formatMoney(item.priceCents, currency)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Remove one ${item.name}`}
                    onClick={() => cart.setQuantity(item.productId, item.quantity - 1)}
                    className="flex size-11 items-center justify-center rounded-full border border-[var(--sl-line)] text-[var(--sl-ink)]"
                  >
                    −
                  </button>
                  <span className="w-6 text-center tabular-nums" aria-live="polite">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Add one ${item.name}`}
                    onClick={() => cart.setQuantity(item.productId, item.quantity + 1)}
                    className="flex size-11 items-center justify-center rounded-full border border-[var(--sl-line)] text-[var(--sl-ink)]"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 border-t border-[var(--sl-line)] pt-4">
          <div className="flex items-center justify-between text-lg font-semibold text-[var(--sl-ink)]">
            <span>Subtotal</span>
            <span>{formatMoney(cart.subtotalCents, currency)}</span>
          </div>
          {demo ? (
            <>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-[var(--sl-muted)]">
                This is a demo, so checkout is switched off. On your live site, clients pay here and the money goes straight to your Stripe account.
              </p>
              <button
                type="button"
                disabled
                className="mt-4 min-h-12 w-full rounded-full bg-[var(--sl-dark)] px-5 py-3 font-semibold text-[var(--sl-dark-ink)] disabled:opacity-50"
              >
                Checkout
              </button>
            </>
          ) : cart.items.length > 0 ? (
            <a
              href={checkoutHref}
              className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--sl-dark)] px-5 py-3 font-semibold text-[var(--sl-dark-ink)]"
            >
              Checkout
            </a>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
