"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useState } from "react";
import dynamic from "next/dynamic";
import { ShoppingBagIcon } from "lucide-react";
import { formatMoney } from "@glamsite/shared/format";
import type { Product } from "@glamsite/shared/types";
import { useCart } from "@/lib/cart";
import { imageSources } from "../media";
import { CartDrawer } from "./CartDrawer";

// Three.js needs a browser, so keep it out of the server bundle entirely.
const TryOnViewer = dynamic(
  () => import("@/components/try-on/TryOnViewer").then((mod) => mod.TryOnViewer),
  { ssr: false }
);

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8";
const sectionPad = "py-20 md:py-[112px]";
const h2 = "font-[family-name:var(--sl-heading)] text-[2rem] font-semibold leading-[1.15] tracking-[-0.01em] md:text-[2.5rem]";

export function ShopSection({
  heading,
  intro,
  products,
  currency,
  businessSlug,
  demo = false,
}: {
  heading: string;
  intro: string;
  products: Product[];
  currency: string;
  businessSlug: string;
  demo?: boolean;
}) {
  const [tryOn, setTryOn] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  // The demo preview has no real business behind it, so there's nothing to check out against.
  const cart = useCart(businessSlug);
  const itemCount = demo ? 0 : cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section id="shop" className={`${sectionPad} scroll-mt-20`}>
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className={h2}>{heading}</h2>
            {intro ? <p className="mt-4 max-w-xl text-[var(--sl-muted)]">{intro}</p> : null}
          </div>
          {demo ? null : (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full border border-[var(--sl-line)] bg-[var(--sl-card)] px-4 py-2 text-sm font-medium text-[var(--sl-ink)]"
            >
              <ShoppingBagIcon className="size-4" aria-hidden />
              Basket
              {itemCount > 0 ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-[var(--sl-dark)] text-xs font-semibold text-[var(--sl-dark-ink)]">
                  {itemCount}
                </span>
              ) : null}
            </button>
          )}
        </div>
        <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id} className="rounded-2xl border border-[var(--sl-line)] bg-[var(--sl-card)] p-5">
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-[var(--sl-accent-soft)]">
                {product.thumbnailUrl ? (
                  <img
                    {...imageSources(product.thumbnailUrl, 400, "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw")}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <h3 className="mt-4 font-[family-name:var(--sl-heading)] text-lg font-semibold">{product.name}</h3>
              <p className="mt-1 text-[var(--sl-muted)]">{formatMoney(product.priceCents, currency)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.modelUrl ? (
                  <button
                    type="button"
                    onClick={() => setTryOn(product)}
                    className="inline-flex items-center justify-center rounded-full border border-[var(--sl-dark)] px-5 py-2 text-sm font-medium text-[var(--sl-dark)] transition hover:bg-[var(--sl-dark)] hover:text-[var(--sl-dark-ink)]"
                  >
                    Try it on
                  </button>
                ) : null}
                {demo ? null : (
                  <button
                    type="button"
                    onClick={() =>
                      cart.add({
                        productId: product.id,
                        name: product.name,
                        priceCents: product.priceCents,
                        thumbnailUrl: product.thumbnailUrl,
                      })
                    }
                    className="inline-flex items-center justify-center rounded-full bg-[var(--sl-dark)] px-5 py-2 text-sm font-medium text-[var(--sl-dark-ink)] transition hover:opacity-90"
                  >
                    Add to basket
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {demo ? null : (
        <CartDrawer open={cartOpen} onOpenChange={setCartOpen} cart={cart} currency={currency} businessSlug={businessSlug} />
      )}

      {tryOn ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setTryOn(null)}
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-4" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-medium text-[var(--sl-ink)]">{tryOn.name}</h3>
              <button
                type="button"
                onClick={() => setTryOn(null)}
                aria-label="Close"
                className="text-[var(--sl-muted)] hover:text-[var(--sl-ink)]"
              >
                ✕
              </button>
            </div>
            <TryOnViewer wigUrl={tryOn.modelUrl} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
