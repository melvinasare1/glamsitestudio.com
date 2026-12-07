import { ArrowRight } from "lucide-react";
import { opensInNewTab } from "../shared";
import { INK } from "./look";
import styles from "./hm.module.css";

/** Shared page width and section spacing. */
export const container = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12";
export const sectionPad = "py-20 md:py-28 lg:py-32";
export const h2 = `${styles.display} text-[clamp(2.5rem,1.6rem+3.4vw,4.5rem)] leading-[0.98]`;
export const quiet = "opacity-75";
export const rule = "border-[color-mix(in_srgb,currentColor_16%,transparent)]";

export type Ground = { from: string; to: string; on: string };

/** A section on its step of the day-to-evening ground. `tone` tells the header what it is over. */
export function Section({
  id,
  ground,
  labelledBy,
  className = "",
  children,
}: {
  id?: string;
  ground: Ground;
  labelledBy?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const dark = ground.on !== INK;
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-tone={dark ? "dark" : "light"}
      className={`${styles.ground} scroll-mt-16 ${className}`}
      style={{ "--from": ground.from, "--to": ground.to, "--on": ground.on } as React.CSSProperties}
    >
      {children}
    </section>
  );
}

export function external(href: string) {
  return opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/**
 * The Book button. On daytime grounds it is an ink pill with a lit candle;
 * on evening grounds the candle colour fills it.
 */
export function BookButton({
  href,
  children,
  evening = false,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  evening?: boolean;
  className?: string;
}) {
  const look = evening
    ? "bg-[var(--hm-candle)] text-[var(--hm-on-candle)] hover:bg-[color-mix(in_srgb,var(--hm-candle)_88%,white)]"
    : "bg-[var(--hm-ink)] text-[var(--hm-cream)] hover:bg-[color-mix(in_srgb,var(--hm-ink)_86%,var(--hm-candle))]";
  return (
    <a
      href={href}
      {...external(href)}
      className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-[0.9375rem] font-semibold transition-[background-color,transform] duration-300 ease-out active:scale-[0.98] ${look} ${className}`}
    >
      {evening ? null : <span aria-hidden className={styles.flame} />}
      {children}
      <ArrowRight aria-hidden className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" />
    </a>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      {...external(href)}
      className={`group inline-flex items-center gap-2 font-semibold underline decoration-[color-mix(in_srgb,currentColor_35%,transparent)] transition-colors hover:decoration-current ${className}`}
    >
      {children}
      <ArrowRight aria-hidden className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" />
    </a>
  );
}

export function SampleNote({ demo, children, className = "" }: { demo: boolean; children: React.ReactNode; className?: string }) {
  if (!demo) return null;
  return <p className={`text-[0.8125rem] font-medium opacity-70 ${className}`}>{children}</p>;
}

export type SocialLink = { key: "instagram" | "tiktok" | "facebook"; href: string };

const SOCIAL: Record<SocialLink["key"], { label: string; path: string }> = {
  instagram: {
    label: "Instagram",
    path: "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8Zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
  },
  tiktok: {
    label: "TikTok",
    path: "M16.6 2h-3.3v13.2a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.1a6.2 6.2 0 1 0 5.3 6.1V8.6a8 8 0 0 0 4.6 1.5V6.8a4.7 4.7 0 0 1-4.6-4.8Z",
  },
  facebook: {
    label: "Facebook",
    path: "M13.5 21.9v-7.4H16l.4-3h-2.9V9.6c0-.8.2-1.4 1.4-1.4h1.6V5.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.4v7.4a10 10 0 1 1 3.1 0Z",
  },
};

export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex gap-2 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={SOCIAL[link.key].label}
            className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_srgb,currentColor_22%,transparent)] transition-colors hover:border-current"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] fill-current">
              <path d={SOCIAL[link.key].path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
