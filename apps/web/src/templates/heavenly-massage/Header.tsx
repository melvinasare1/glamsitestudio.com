"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { external } from "./parts";
import styles from "./hm.module.css";
import { logoSources } from "../logo";

type NavLink = { href: string; label: string };

/**
 * A thin bar that takes on the light of the section under it: stone by day,
 * umber once the page has turned to evening.
 */
export function Header({
  name,
  logo,
  links,
  bookHref,
  bookLabel,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  bookHref: string;
  bookLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const sections = document.querySelectorAll<HTMLElement>("[data-tone]");
      let tone = "light";
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 36 && rect.bottom > 36) {
          tone = section.dataset.tone ?? "light";
          break;
        }
      }
      setDark(tone === "dark");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tone = dark
    ? "bg-[color-mix(in_srgb,var(--hm-night)_86%,transparent)] text-[var(--hm-cream)] border-[color-mix(in_srgb,var(--hm-cream)_12%,transparent)]"
    : "bg-[color-mix(in_srgb,var(--hm-day)_88%,transparent)] text-[var(--hm-ink)] border-[color-mix(in_srgb,var(--hm-ink)_10%,transparent)]";
  const book = dark
    ? "bg-[var(--hm-candle)] text-[var(--hm-on-candle)]"
    : "bg-[var(--hm-ink)] text-[var(--hm-cream)]";

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-[background-color,color,border-color] duration-500 ease-out ${tone}`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <a href="#top" className="flex min-w-0 items-center" aria-label={`${name}, back to top`}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- owner logos come in any shape.
            <img {...logoSources(logo, 160)} alt={name} className="max-h-10 w-auto max-w-40 object-contain" />
          ) : (
            <span className={`${styles.display} truncate whitespace-nowrap text-[1.375rem] leading-none sm:text-[1.625rem]`}>{name}</span>
          )}
        </a>

        {links.length ? (
          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[0.9375rem] opacity-80 transition-opacity hover:opacity-100"
              >
                {link.label}
              </a>
            ))}
          </nav>
        ) : null}

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={bookHref}
            {...external(bookHref)}
            aria-label={bookLabel}
            className={`inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 text-[0.875rem] font-semibold transition-colors duration-500 sm:px-5 ${book}`}
          >
            {dark ? null : <span aria-hidden className={styles.flame} />}
            <span className="hidden sm:inline">{bookLabel}</span>
            <span className="sm:hidden" aria-hidden>
              Book
            </span>
          </a>
          {links.length ? (
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_srgb,currentColor_22%,transparent)] lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="hm-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          ) : null}
        </div>
      </div>

      {open && links.length ? (
        <nav id="hm-menu" aria-label="Main" className="border-t border-[color-mix(in_srgb,currentColor_12%,transparent)] lg:hidden">
          <ul className="mx-auto w-full max-w-[1320px] px-5 pb-6 pt-2 sm:px-8">
            {links.map((link, index) => (
              <li key={link.href}>
                <a
                  ref={index === 0 ? firstLink : undefined}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`${styles.display} block border-b border-[color-mix(in_srgb,currentColor_12%,transparent)] py-3 text-[1.75rem] leading-tight`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
