"use client";

import { BookButton } from "./parts";
import { bookWith, choose, useChoice } from "./choice";
import styles from "./hm.module.css";

export type StripTreatment = { id: string; name: string; duration: string; price: string };

/**
 * The first screen's working booking form: pick a treatment, see how long it
 * takes and what it costs, carry on to booking with it already chosen.
 */
export function BookingStrip({
  treatments,
  bookHref,
  bookLabel,
  menuHref,
}: {
  treatments: StripTreatment[];
  bookHref: string;
  bookLabel: string;
  menuHref: string | null;
}) {
  const chosen = useChoice(treatments[0]?.id ?? null);
  const carries = bookHref.includes("/book");

  if (!treatments.length) {
    return <BookButton href={bookHref}>{bookLabel}</BookButton>;
  }

  return (
    <form className="w-full" onSubmit={(event) => event.preventDefault()}>
      <fieldset>
        <legend className="mb-3 text-[0.9375rem] font-semibold">Choose a treatment</legend>
        <div className="border-t border-[color-mix(in_srgb,var(--hm-ink)_16%,transparent)]">
          {treatments.map((treatment) => {
            const active = chosen === treatment.id;
            return (
              <label
                key={treatment.id}
                className={`group grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-4 border-b border-[color-mix(in_srgb,var(--hm-ink)_16%,transparent)] px-3 py-3.5 transition-colors duration-300 ${
                  active ? "bg-[color-mix(in_srgb,var(--hm-ink)_7%,transparent)]" : "hover:bg-[color-mix(in_srgb,var(--hm-ink)_4%,transparent)]"
                }`}
              >
                <input
                  type="radio"
                  name="hm-treatment"
                  value={treatment.id}
                  checked={active}
                  onChange={() => choose(treatment.id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className={`flex size-[18px] items-center justify-center rounded-full border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--hm-candle)] ${
                    active ? "border-[var(--hm-ink)]" : "border-[color-mix(in_srgb,var(--hm-ink)_35%,transparent)]"
                  }`}
                >
                  <span className={`size-2 rounded-full bg-[var(--hm-ink)] transition-transform duration-300 ease-out ${active ? "scale-100" : "scale-0"}`} />
                </span>
                <span className="min-w-0 text-[1rem] font-medium leading-snug">{treatment.name}</span>
                <span className={`${styles.figures} whitespace-nowrap text-right text-[0.9375rem]`}>
                  <span className="opacity-70">{treatment.duration}</span>
                  <span className="mx-2 opacity-40" aria-hidden>
                    ·
                  </span>
                  {treatment.price}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <BookButton href={bookWith(bookHref, chosen)}>{carries ? "Continue to booking" : bookLabel}</BookButton>
        {menuHref ? (
          <a href={menuHref} className="text-[0.9375rem] font-medium underline decoration-[color-mix(in_srgb,currentColor_35%,transparent)] hover:decoration-current">
            See all treatments
          </a>
        ) : null}
      </div>
    </form>
  );
}
