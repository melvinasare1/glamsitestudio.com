"use client";

/* eslint-disable @next/next/no-img-element -- the viewer image carries its own srcset (see photoSources) */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Photo, TextLink, container, h2, mono, no, photoSources, quiet } from "./parts";
import styles from "./exhibit.module.css";

type Item = { image: string; caption: string };

/**
 * Where each work hangs on desktop, repeating every six: two works per row,
 * different sizes, different heights, never the same frame twice in a row.
 * Phones get one column whose frames alternate width and side.
 */
const HANG = [
  { place: "lg:col-span-6 lg:col-start-1", aspect: "aspect-[4/5]", offset: "" },
  { place: "lg:col-span-4 lg:col-start-9", aspect: "aspect-[3/4]", offset: "lg:mt-28" },
  { place: "lg:col-span-4 lg:col-start-2", aspect: "aspect-square", offset: "lg:mt-10" },
  { place: "lg:col-span-6 lg:col-start-7", aspect: "aspect-[4/3]", offset: "lg:mt-24" },
  { place: "lg:col-span-5 lg:col-start-1", aspect: "aspect-[3/4]", offset: "lg:mt-6" },
  { place: "lg:col-span-4 lg:col-start-8", aspect: "aspect-[2/3]", offset: "lg:mt-32" },
];

const PHONE = ["w-full", "ml-auto w-[78%]", "w-[88%]", "ml-auto w-full", "w-[74%]", "ml-auto w-[86%]"];

/**
 * The gallery as a show: the first work hung large and whole, the rest in an
 * asymmetric hang with numbered labels. Any work opens a full-screen viewer
 * (arrow keys, swipe, Escape).
 */
export function Show({ heading, items, instagram }: { heading: string; items: Item[]; instagram: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const [feature, ...hang] = items;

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

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (open === null) return;
    if (event.key === "ArrowRight") show(open + 1);
    if (event.key === "ArrowLeft") show(open - 1);
  };

  const label = (index: number, caption: string, className = "") => (
    <figcaption className={`mt-3 flex gap-4 text-[0.9375rem] leading-snug ${className}`}>
      <span className={`${mono} pt-px ${quiet}`}>{no(index)}</span>
      {caption ? <span>{caption}</span> : null}
    </figcaption>
  );

  // `whole`: the work is shown entire on the wall (contain), never cropped; used for the feature.
  const work = (item: Item, index: number, aspect: string, sizes: string, whole = false) => (
    <button
      type="button"
      onClick={() => show(index)}
      className={`${styles.frame} relative block w-full cursor-zoom-in overflow-hidden ${whole ? "" : "bg-[var(--ex-floor)]"} ${aspect}`}
      aria-label={`View work ${no(index)}${item.caption ? `: ${item.caption}` : ""}`}
    >
      <Photo src={item.image} alt={item.caption || `Work ${no(index)}`} sizes={sizes} className={whole ? "object-contain" : ""} />
    </button>
  );

  const current = open !== null ? items[open] : null;

  return (
    <section id="work" aria-labelledby="work-title" className="bg-[var(--ex-wall)] pb-24 pt-20 md:pb-32 md:pt-28">
      <div className={`${container} flex flex-col gap-6 md:flex-row md:items-end md:justify-between`}>
        <h2 id="work-title" className={h2}>
          {heading}
        </h2>
        {instagram ? (
          <TextLink href={instagram} className="text-[1.0625rem]">
            More on Instagram
          </TextLink>
        ) : null}
      </div>

      {feature ? (
        <figure className={`${container} mt-12 md:mt-16`}>
          {/* The feature hangs whole at its own proportions, centred on a tall stretch of wall. */}
          {work(feature, 0, "h-[min(80svh,52rem)]", "(min-width: 1024px) 80vw, 100vw", true)}
          <div className="text-center">{label(0, feature.caption, "justify-center")}</div>
        </figure>
      ) : null}

      {hang.length ? (
        <ul className={`${container} mt-16 grid gap-y-14 md:mt-24 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-20`}>
          {hang.map((item, offsetIndex) => {
            const index = offsetIndex + 1;
            const spot = HANG[offsetIndex % HANG.length];
            return (
              <li key={`${item.image}-${index}`} className={`${PHONE[offsetIndex % PHONE.length]} lg:ml-0 lg:w-auto ${spot.place} ${spot.offset}`}>
                <figure>
                  {work(item, index, spot.aspect, "(min-width: 1024px) 50vw, 90vw")}
                  {label(index, item.caption)}
                </figure>
              </li>
            );
          })}
        </ul>
      ) : null}

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        aria-label="Gallery viewer"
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
              <p className={mono} aria-live="polite">
                {no(open)} / {no(items.length - 1)}
              </p>
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="flex size-12 items-center justify-center"
                aria-label="Close viewer"
                autoFocus
              >
                <X className="size-6" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
            <div className="relative min-h-0 px-4 sm:px-20">
              <img
                key={current.image}
                {...photoSources(current.image, "100vw")}
                alt={current.caption || `Work ${no(open)}`}
                className={`${styles.viewerImg} h-full w-full object-contain`}
              />
              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => show(open - 1)}
                    aria-label="Previous work"
                    className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center sm:flex"
                  >
                    <ArrowLeft className="size-6" strokeWidth={1.5} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => show(open + 1)}
                    aria-label="Next work"
                    className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center sm:flex"
                  >
                    <ArrowRight className="size-6" strokeWidth={1.5} aria-hidden />
                  </button>
                </>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
              <p className="text-[1rem]">{current.caption}</p>
              {items.length > 1 ? (
                <div className="flex gap-1 sm:hidden">
                  <button type="button" onClick={() => show(open - 1)} aria-label="Previous work" className="flex size-12 items-center justify-center">
                    <ArrowLeft className="size-6" strokeWidth={1.5} aria-hidden />
                  </button>
                  <button type="button" onClick={() => show(open + 1)} aria-label="Next work" className="flex size-12 items-center justify-center">
                    <ArrowRight className="size-6" strokeWidth={1.5} aria-hidden />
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
