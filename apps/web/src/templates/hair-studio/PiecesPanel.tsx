"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useEffect, useState } from "react";
import { CheckIcon, PlusIcon } from "lucide-react";
import { formatMoney } from "@glamsite/shared/format";
import type { Product } from "@glamsite/shared/types";
import { imageSources } from "../media";

/**
 * "The pieces": the wig on the front of the ring, then everything else the
 * shop sells as add-ons, and one button that puts the whole look in the
 * basket.
 */
export function PiecesPanel({
  heading,
  addOnsLabel,
  look,
  addOns,
  currency,
  onAdd,
}: {
  heading: string;
  addOnsLabel: string;
  look: Product | null;
  addOns: Product[];
  currency: string;
  onAdd: (products: Product[]) => void;
}) {
  const pieces = look ? [look, ...addOns] : addOns;
  const total = pieces.reduce((sum, item) => sum + item.priceCents, 0);
  // Which button last added something, for a moment of "Added" feedback.
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    if (!added) return;
    const timeout = setTimeout(() => setAdded(null), 1600);
    return () => clearTimeout(timeout);
  }, [added]);

  function add(key: string, products: Product[]) {
    onAdd(products);
    setAdded(key);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-baseline justify-between px-6 pt-6">
        <h2 className="font-[family-name:var(--hs-serif)] text-[1.75rem] leading-none">{heading}</h2>
        <span className="text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">{pieces.length} items</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
        {look ? (
          <div key={look.id} className="hs-fade mt-5 border-b border-[var(--hs-line)] pb-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">{look.category || "Wig"}</p>
            <div className="mt-1 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-[family-name:var(--hs-serif)] text-[2rem] leading-[1.05]">{look.name}</h3>
              </div>
              <p className="shrink-0 pt-1 text-base font-medium">{formatMoney(look.priceCents, currency)}</p>
            </div>
            {look.details.length ? (
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-t border-[var(--hs-line)] pt-3 text-sm">
                {look.details.map((row) => (
                  <div key={row.label} className="contents">
                    <dt className="text-[var(--hs-muted)]">{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {look.description ? <p className="mt-3 text-sm text-[var(--hs-muted)]">{look.description}</p> : null}
            <button
              type="button"
              onClick={() => add(look.id, [look])}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--hs-ink)] px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--hs-ink)] hover:text-[var(--hs-ground)]"
            >
              {added === look.id ? <CheckIcon className="size-4" aria-hidden /> : <PlusIcon className="size-4" aria-hidden />}
              {added === look.id ? "Added" : "Add wig only"}
            </button>
          </div>
        ) : null}

        {addOns.length > 0 ? (
          <>
            <p className="mt-5 text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">{addOnsLabel}</p>
            <ul className="mt-2 divide-y divide-[var(--hs-line)]">
              {addOns.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="size-14 shrink-0 overflow-hidden rounded-md bg-[var(--hs-card)]">
                    {item.thumbnailUrl ? <img {...imageSources(item.thumbnailUrl, 56)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--hs-muted)]">{item.category}</p>
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-sm text-[var(--hs-muted)]">{formatMoney(item.priceCents, currency)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => add(item.id, [item])}
                    aria-label={`Add ${item.name} to basket`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--hs-line)] transition-colors hover:border-[var(--hs-ink)]"
                  >
                    {added === item.id ? <CheckIcon className="size-4" aria-hidden /> : <PlusIcon className="size-4" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      {pieces.length > 1 ? (
        <div className="border-t border-[var(--hs-line)] px-6 py-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-[var(--hs-muted)]">The full look</span>
            <span className="font-medium">{formatMoney(total, currency)}</span>
          </div>
          <button
            type="button"
            onClick={() => add("all", pieces)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--hs-ink)] px-5 py-3.5 text-sm font-semibold text-[var(--hs-ground)] transition-opacity hover:opacity-90"
          >
            {added === "all" ? <CheckIcon className="size-4" aria-hidden /> : null}
            {added === "all" ? "Added to basket" : "Add the full look"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
