"use client";

/* eslint-disable @next/next/no-img-element -- the viewer image carries its own srcset (see photoSources) */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Photo, TextLink, container, h2, photoSources, quiet } from "./parts";
import styles from "./lido.module.css";

type Item = { image: string; caption: string };

/** The rail's rhythm: each photo's proportions, repeating, so it never reads as a grid. */
const SHAPES = ["aspect-[4/5]", "aspect-[3/4]", "aspect-[5/4]", "aspect-[4/5]", "aspect-square", "aspect-[2/3]"];

/**
 * Recent work as one editorial rail: photographs of different proportions on
 * a shared baseline, captions underneath, swiped on a phone and stepped with
 * arrow buttons on desktop. Any photo opens a full-screen viewer (arrow
 * keys, swipe, Escape).
 */
export function Gallery({ heading, items, instagram }: { heading: string; items: Item[]; instagram: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const touch = useRef<number | null>(null);

  const show = useCallback(
    (index: number) => {
      setOpen(((index % items.length) + items.length) % items.length);
    },
    [items.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open !== null && !dialog.open) dialog.showModal();
    if (open === null && dialog.open) dialog.close();
  }, [open]);

  // Know when the rail is at either end, so the arrow buttons can say so.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const update = () =>
      setEdges({ start: rail.scrollLeft <= 4, end: rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4 });
    update();
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      rail.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const step = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.75, behavior: reduce ? "auto" : "smooth" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (open === null) return;
    if (event.key === "ArrowRight") show(open + 1);
    if (event.key === "ArrowLeft") show(open - 1);
  };

  const current = open !== null ? items[open] : null;
  const count = (index: number) => `${index + 1} of ${items.length}`;
  const arrow = `${styles.railButton} flex size-12 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--lido-ink)_22%,transparent)]`;

  return (
    <section id="work" aria-labelledby="work-title" className="py-20 md:py-32">
      <div className={`${container} flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between`}>
        <div>
          <h2 id="work-title" className={h2}>
            {heading}
          </h2>
          {instagram ? (
            <TextLink href={instagram} className="mt-3">
              More on Instagram
            </TextLink>
          ) : null}
        </div>
        {items.length > 2 ? (
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label="Scroll back through the photos" className={arrow}>
              <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label="Scroll on through the photos" className={arrow}>
              <ArrowRight className="size-5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        ) : null}
      </div>

      <ul
        ref={railRef}
        aria-label={heading}
        className={`${styles.rail} ${styles.railInset} mt-10 flex items-end gap-3 overflow-x-auto pb-2 sm:gap-5 md:mt-14`}
      >
        {items.map((item, index) => (
          <li
            key={`${item.image}-${index}`}
            className="w-[72%] max-w-[26rem] shrink-0 snap-start sm:w-auto sm:max-w-none"
          >
            <figure>
              <button
                type="button"
                onClick={() => show(index)}
                className={`${styles.work} relative block w-full cursor-zoom-in overflow-hidden rounded-[4px] bg-[var(--lido-peach)] sm:h-[clamp(20rem,44vw,34rem)] sm:w-auto ${SHAPES[index % SHAPES.length]}`}
                aria-label={`Open photo ${count(index)}${item.caption ? `: ${item.caption}` : ""}`}
              >
                <Photo src={item.image} alt={item.caption || `Recent work, photo ${index + 1}`} sizes="(min-width: 640px) 32rem, 72vw" />
              </button>
              {item.caption ? <figcaption className={`mt-3 max-w-[28ch] text-[0.9375rem] leading-snug ${quiet}`}>{item.caption}</figcaption> : null}
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        aria-label="Photo viewer"
        className={styles.viewer}
        onTouchStart={(event) => {
          touch.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touch.current === null || open === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? touch.current) - touch.current;
          if (Math.abs(delta) > 48) show(open + (delta < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        {current && open !== null ? (
          <div className="grid h-full grid-rows-[auto_1fr_auto]">
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <p className={`${styles.tabular} text-[0.9375rem]`} aria-live="polite">
                {count(open)}
              </p>
              <button type="button" onClick={() => setOpen(null)} className="flex size-12 items-center justify-center" aria-label="Close viewer" autoFocus>
                <X className="size-6" strokeWidth={1.75} aria-hidden />
              </button>
            </div>
            <div className="relative min-h-0 px-4 sm:px-20">
              <img
                key={current.image}
                {...photoSources(current.image, "100vw")}
                alt={current.caption || `Recent work, photo ${open + 1}`}
                className={`${styles.viewerImg} h-full w-full object-contain`}
              />
              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => show(open - 1)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center sm:flex"
                  >
                    <ArrowLeft className="size-6" strokeWidth={1.75} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => show(open + 1)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center sm:flex"
                  >
                    <ArrowRight className="size-6" strokeWidth={1.75} aria-hidden />
                  </button>
                </>
              ) : null}
            </div>
            <div className="flex min-h-16 items-center justify-between gap-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
              <p className="text-[1rem]">{current.caption}</p>
              {items.length > 1 ? (
                <div className="flex gap-1 sm:hidden">
                  <button type="button" onClick={() => show(open - 1)} aria-label="Previous photo" className="flex size-12 items-center justify-center">
                    <ArrowLeft className="size-6" strokeWidth={1.75} aria-hidden />
                  </button>
                  <button type="button" onClick={() => show(open + 1)} aria-label="Next photo" className="flex size-12 items-center justify-center">
                    <ArrowRight className="size-6" strokeWidth={1.75} aria-hidden />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
