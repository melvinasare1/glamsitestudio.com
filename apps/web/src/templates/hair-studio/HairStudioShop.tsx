"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowLeftIcon, ArrowRightIcon, BoxIcon, ShoppingBagIcon, XIcon } from "lucide-react";
import { lookImage, splitLooks } from "@glamsite/shared/shop";
import type { Product } from "@glamsite/shared/types";
import { useCart } from "@/lib/cart";
import { CartDrawer } from "../salon/CartDrawer";
import { ContactSheet, type ContactDetails } from "./ContactSheet";
import { LookDetail } from "./LookDetail";
import { LookRing } from "./LookRing";
import { PiecesPanel } from "./PiecesPanel";
import { logoSources } from "../logo";

// Three.js needs a browser, so keep it out of the server bundle entirely; it
// only loads when someone opens "View in 3D".
const TryOnViewer = dynamic(() => import("@/components/try-on/TryOnViewer").then((mod) => mod.TryOnViewer), {
  ssr: false,
});

/** Horizontal drag, in pixels, that counts as a swipe to the next look. */
const SWIPE_PX = 40;

/**
 * The whole Hair Studio page: header, the ring of looks, and the pieces
 * panel. Cart and checkout are the same as the Salon shop section
 * (useCart + CartDrawer → /api/shop/checkout); only the layout differs.
 */
export function HairStudioShop({
  businessName,
  businessSlug,
  logoUrl,
  announcement,
  headline,
  intro,
  piecesHeading,
  addOnsLabel,
  products,
  currency,
  bookHref,
  bookLabel,
  bookInNewTab,
  contact,
  demo,
}: {
  businessName: string;
  businessSlug: string;
  logoUrl: string;
  announcement: string;
  headline: string;
  intro: string;
  piecesHeading: string;
  addOnsLabel: string;
  products: Product[];
  currency: string;
  bookHref: string | null;
  bookLabel: string;
  bookInNewTab: boolean;
  contact: ContactDetails | null;
  demo: boolean;
}) {
  // Wigs with a photo are the looks on the ring; everything else is an add-on.
  const { looks, addOns } = useMemo(() => splitLooks(products), [products]);
  const ringLooks = useMemo(
    () => looks.map((item) => ({ id: item.id, name: item.name, photoUrl: lookImage(item), hasSpin: item.spinFrames.length >= 2 })),
    [looks],
  );

  // Unbounded ring position; the active look is position mod count.
  const [position, setPosition] = useState(0);
  const count = looks.length;
  const active = count ? ((position % count) + count) % count : 0;
  const look = looks[active] ?? null;

  const [viewing3d, setViewing3d] = useState(false);
  // Detail mode: the front wig alone on the stage, as a 360° spin. Changing look keeps it open.
  const [detailOpen, setDetailOpen] = useState(false);

  const go = useCallback((delta: number) => {
    setPosition((value) => value + delta);
    setViewing3d(false);
  }, []);

  /** Jump to a look by index, the short way round the ring. */
  const goTo = useCallback(
    (index: number) => {
      if (!count) return;
      let delta = (index - active) % count;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      go(delta);
    },
    [active, count, go],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === "Escape") {
        setViewing3d(false);
        setDetailOpen(false);
      }
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // A horizontal drag or swipe across the stage turns the ring one look.
  const drag = useRef<{ x: number; y: number } | null>(null);
  // Set when a drag just turned the ring, so the click that ends it doesn't also select a card.
  const swiped = useRef(false);
  function onPointerDown(event: React.PointerEvent) {
    // In detail mode a drag turns the 360° spin instead.
    if (detailOpen) return;
    drag.current = { x: event.clientX, y: event.clientY };
    swiped.current = false;
  }
  function onPointerUp(event: React.PointerEvent) {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  }
  function endDrag() {
    drag.current = null;
  }
  function selectCard(index: number) {
    if (swiped.current) return;
    goTo(index);
  }

  // The demo has no real business behind it, so there's nothing to check out against.
  const cart = useCart(businessSlug);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const [cartOpen, setCartOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [demoNote, setDemoNote] = useState(false);

  function addToCart(items: Product[]) {
    for (const item of items) {
      cart.add({ productId: item.id, name: item.name, priceCents: item.priceCents, thumbnailUrl: item.thumbnailUrl });
    }
  }

  function openBasket() {
    if (demo) setDemoNote(true);
    else setCartOpen(true);
  }

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className={`flex min-h-[100svh] flex-col lg:min-h-0 ${
        // The demo page puts a one-line notice bar above the site; keep the shop to one screen under it.
        demo ? "lg:h-[calc(100svh-32px)]" : "lg:h-[100svh]"
      }`}
    >
      {announcement ? (
        <p className="bg-[var(--hs-ink)] px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--hs-ground)]">
          {announcement}
        </p>
      ) : null}

      <header className="flex items-center justify-between gap-4 border-b border-[var(--hs-line)] px-4 py-3 md:px-8">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- logo aspect ratio is unknown
          <img {...logoSources(logoUrl, 320)} alt={businessName} className="h-8 w-auto" />
        ) : (
          <span className="truncate font-[family-name:var(--hs-serif)] text-2xl leading-none">{businessName}</span>
        )}
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          {contact ? (
            <button type="button" onClick={() => setContactOpen(true)} className="hidden rounded-full px-3 py-2 hover:bg-[var(--hs-card)] sm:block">
              Contact
            </button>
          ) : null}
          {bookHref ? (
            <a
              href={bookHref}
              {...(bookInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="whitespace-nowrap rounded-full px-2.5 py-2 hover:bg-[var(--hs-card)] sm:px-3"
            >
              {bookLabel}
            </a>
          ) : null}
          <button
            type="button"
            onClick={openBasket}
            className="relative inline-flex items-center gap-2 rounded-full border border-[var(--hs-line)] px-3.5 py-2 font-medium hover:border-[var(--hs-ink)]"
          >
            <ShoppingBagIcon className="size-4" aria-hidden />
            <span className="hidden sm:inline">Basket</span>
            {itemCount > 0 ? (
              <span className="flex size-5 items-center justify-center rounded-full bg-[var(--hs-ink)] text-xs font-semibold text-[var(--hs-ground)]">
                {itemCount}
              </span>
            ) : null}
          </button>
        </nav>
      </header>

      <main className="flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-label="Try on" className="relative flex h-[68svh] min-h-[440px] flex-col lg:h-auto lg:min-h-0">
          <div className="px-4 pt-5 md:px-8 lg:pointer-events-none lg:absolute lg:left-8 lg:top-8 lg:z-10 lg:max-w-sm lg:p-0">
            <h1 className="font-[family-name:var(--hs-serif)] text-[2.5rem] leading-[1] md:text-[3.5rem]">{headline}</h1>
            {intro ? <p className="mt-3 max-w-xs text-sm text-[var(--hs-muted)]">{intro}</p> : null}
          </div>

          {count ? (
            <div
              className="relative min-h-0 flex-1 select-none"
              style={{ touchAction: "pan-y" }}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={endDrag}
              onPointerLeave={endDrag}
            >
              {detailOpen && look ? (
                <LookDetail look={look} onClose={() => setDetailOpen(false)} />
              ) : (
                <LookRing looks={ringLooks} position={position} onSelect={selectCard} onOpen={() => !swiped.current && setDetailOpen(true)} />
              )}
              {look?.modelUrl ? (
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => setViewing3d(true)}
                  className="absolute bottom-4 right-4 z-[200] inline-flex items-center gap-2 rounded-full bg-[var(--hs-ground)]/90 px-4 py-2 text-sm font-medium shadow-sm backdrop-blur hover:bg-[var(--hs-ground)]"
                >
                  <BoxIcon className="size-4" aria-hidden />
                  View in 3D
                </button>
              ) : null}
              {viewing3d && look?.modelUrl ? (
                <div className="absolute inset-0 z-[300] flex items-center justify-center bg-[var(--hs-ground)] p-4" onPointerDown={(event) => event.stopPropagation()}>
                  <div className="relative h-full max-h-full w-auto" style={{ aspectRatio: "3 / 4" }}>
                    <TryOnViewer wigUrl={look.modelUrl} className="h-full" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewing3d(false)}
                    aria-label="Close 3D view"
                    className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-[var(--hs-line)] bg-[var(--hs-ground)] hover:border-[var(--hs-ink)]"
                  >
                    <XIcon className="size-4" aria-hidden />
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-[var(--hs-muted)]">
              New styles are on their way. Everything we sell today is in the list.
            </div>
          )}

          {count ? (
            <div className="flex items-center justify-between gap-4 px-4 pb-4 md:px-8 md:pb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous look"
                  className="flex size-10 items-center justify-center rounded-full border border-[var(--hs-line)] hover:border-[var(--hs-ink)]"
                >
                  <ArrowLeftIcon className="size-4" aria-hidden />
                </button>
                <ol className="hidden items-center gap-1 sm:flex">
                  {looks.map((item, index) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Show ${item.name}`}
                        aria-current={index === active}
                        className={`px-1.5 py-1 text-xs tabular-nums transition-colors ${
                          index === active ? "text-[var(--hs-ink)] underline underline-offset-4" : "text-[var(--hs-muted)] hover:text-[var(--hs-ink)]"
                        }`}
                      >
                        {pad(index + 1)}
                      </button>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next look"
                  className="flex size-10 items-center justify-center rounded-full border border-[var(--hs-line)] hover:border-[var(--hs-ink)]"
                >
                  <ArrowRightIcon className="size-4" aria-hidden />
                </button>
              </div>
              <div className="flex items-center gap-3 text-right">
                <span className="hidden text-xs text-[var(--hs-muted)] md:inline">Swipe or use the arrows · tap a look for 360°</span>
                <span className="text-sm">
                  <span className="font-medium">{look?.name}</span>{" "}
                  <span className="tabular-nums text-[var(--hs-muted)]">
                    {pad(active + 1)} / {pad(count)}
                  </span>
                </span>
              </div>
            </div>
          ) : null}
        </section>

        <aside className="border-t border-[var(--hs-line)] bg-[var(--hs-panel)] lg:min-h-0 lg:border-l lg:border-t-0">
          <PiecesPanel
            heading={piecesHeading}
            addOnsLabel={addOnsLabel}
            look={look}
            addOns={addOns}
            currency={currency}
            onAdd={addToCart}
          />
        </aside>
      </main>

      {contact ? (
        // The header has no room for Contact on a phone, so it sits at the foot of the page instead.
        <button
          type="button"
          onClick={() => setContactOpen(true)}
          className="border-t border-[var(--hs-line)] px-4 py-5 text-left text-sm sm:hidden"
        >
          Questions? <span className="underline underline-offset-4">Contact {businessName}</span>
        </button>
      ) : null}

      {demo ? null : (
        <CartDrawer open={cartOpen} onOpenChange={setCartOpen} cart={cart} currency={currency} businessSlug={businessSlug} />
      )}
      {demoNote ? (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setDemoNote(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-[var(--hs-ink)]" onClick={(event) => event.stopPropagation()}>
            <p className="font-[family-name:var(--hs-serif)] text-2xl">Basket ({itemCount})</p>
            <p className="mt-2 text-sm text-[var(--hs-muted)]">
              This is a demo, so checkout is switched off. On your live site, clients pay here and the money goes straight to your Stripe account.
            </p>
            <button type="button" onClick={() => setDemoNote(false)} className="mt-5 w-full rounded-full bg-[var(--hs-ink)] px-5 py-3 text-sm font-semibold text-[var(--hs-ground)]">
              Keep browsing
            </button>
          </div>
        </div>
      ) : null}
      {contact && contactOpen ? <ContactSheet details={contact} slug={businessSlug} demo={demo} onClose={() => setContactOpen(false)} /> : null}
    </div>
  );
}
