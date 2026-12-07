import { BookButton, Section, container, type Ground } from "./parts";
import styles from "./hm.module.css";

/**
 * Lamplight. The last section is the darkest ground on the page with a pool
 * of candle light under one large line and the Book button.
 */
export function Close({
  ground,
  heading,
  body,
  bookHref,
  ctaLabel,
  phone,
  phoneHref,
}: {
  ground: Ground;
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  phone: string;
  phoneHref: string | null;
}) {
  return (
    <Section id="booking" ground={ground} labelledBy="hm-close-title" className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(48%_36%_at_50%_60%,color-mix(in_srgb,var(--hm-candle)_24%,transparent),color-mix(in_srgb,var(--hm-candle)_7%,transparent)_55%,transparent)]"
      />
      <div className={`${container} flex flex-col items-center py-28 text-center md:py-40`}>
        <h2 id="hm-close-title" className={`${styles.display} max-w-[14ch] text-[clamp(3.25rem,2rem+5.6vw,7rem)] leading-[0.92]`}>
          {heading}
        </h2>
        {body ? <p className="mt-7 max-w-[46ch] text-[1.125rem] leading-relaxed opacity-80">{body}</p> : null}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          <BookButton href={bookHref} evening>
            {ctaLabel}
          </BookButton>
          {phone && phoneHref ? (
            <a href={phoneHref} className={`${styles.figures} text-[1rem] font-medium underline decoration-[color-mix(in_srgb,currentColor_35%,transparent)] hover:decoration-current`}>
              or call {phone}
            </a>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
