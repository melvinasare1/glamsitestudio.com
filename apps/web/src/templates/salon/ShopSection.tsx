"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useEffect, useState } from "react";
import { ShoppingBagIcon } from "lucide-react";
import { formatMoney } from "@glamsite/shared/format";
import type { Product } from "@glamsite/shared/types";
import { useCart } from "@/lib/cart";
import { imageSources } from "../media";
import { CartDrawer } from "./CartDrawer";
import { h2, h3, muted, room } from "./parts";
import styles from "./salon.module.css";

/** The shop room: every product on one shelf, and a basket that checks out to the business. */
export function ShopSection({
  heading,
  intro,
  products,
  currency,
  businessSlug,
  checkoutHref,
  demo = false,
}: {
  heading: string;
  intro: string;
  products: Product[];
  currency: string;
  businessSlug: string;
  checkoutHref: string;
  demo?: boolean;
}) {
  const [cartOpen, setCartOpen] = useState(false);
  const [added, setAdded] = useState<Product | null>(null);
  // Every template's demo shares one slug, so the Salon demo keeps a basket of its own.
  const cart = useCart(demo ? `${businessSlug}-salon` : businessSlug);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  // Two to a row on a phone, so a longer shelf doesn't turn into a long scroll.
  const phoneColumns = products.length > 2;
  const columns = products.length === 1 ? "sm:grid-cols-2 lg:grid-cols-3" : products.length === 2 ? "sm:grid-cols-2" : products.length % 4 === 0 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="shop" aria-labelledby="shop-title" className={styles.section}>
      <div className={`${room} flex flex-wrap items-end justify-between gap-6 lg:py-14`}>
        <div>
          <h2 id="shop-title" className={h2}>
            {heading}
          </h2>
          {intro ? <p className="mt-4 max-w-[50ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{intro}</p> : null}
        </div>
        <button type="button" onClick={() => setCartOpen(true)} className={styles.btn}>
          <ShoppingBagIcon className="size-4" aria-hidden />
          Basket{itemCount > 0 ? ` (${itemCount})` : ""}
        </button>
      </div>
      <p role="status" className="sr-only">
        {added ? `${added.name} added to your basket` : ""}
      </p>
      <ul className={`${styles.rooms} ${phoneColumns ? "grid-cols-2" : ""} ${columns}`}>
        {products.map((product) => (
          <li key={product.id} className="flex flex-col">
            <div className="relative aspect-square overflow-hidden bg-[var(--sl-accent-soft)]">
              {product.thumbnailUrl ? (
                <img
                  {...imageSources(product.thumbnailUrl, 640, `(min-width: 1024px) 33vw, (min-width: 640px) 50vw, ${phoneColumns ? 50 : 100}vw`)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
              ) : (
                <ShoppingBagIcon className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 opacity-40" strokeWidth={1.25} aria-hidden />
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between gap-5 border-t border-[var(--sl-ink)] px-4 py-5 sm:px-5 sm:py-6 md:px-8 lg:px-10">
              <div>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                  <h3 className={`${h3} min-w-0 max-sm:text-[1.1875rem]`}>{product.name}</h3>
                  <p className="shrink-0 text-[1.125rem] font-semibold tabular-nums">{formatMoney(product.priceCents, currency)}</p>
                </div>
                {product.description ? <p className={`mt-2 line-clamp-3 leading-relaxed max-sm:text-[0.9375rem] max-sm:leading-snug ${muted}`}>{product.description}</p> : null}
              </div>
              <button
                type="button"
                data-tone="solid"
                onClick={() => {
                  cart.add({
                    productId: product.id,
                    name: product.name,
                    priceCents: product.priceCents,
                    thumbnailUrl: product.thumbnailUrl,
                  });
                  setAdded(product);
                }}
                className={`${styles.btn} max-sm:w-full max-sm:px-3 max-sm:whitespace-nowrap sm:min-w-[9.5rem] sm:self-start`}
              >
                {added?.id === product.id ? "Added" : "Add to basket"}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} cart={cart} currency={currency} checkoutHref={checkoutHref} demo={demo} />
    </section>
  );
}
