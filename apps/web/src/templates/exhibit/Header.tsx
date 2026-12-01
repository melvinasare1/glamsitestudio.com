"use client";

import { useEffect, useRef, useState } from "react";
import { Block, Wordmark, mono, no, type NavLink } from "./parts";
import styles from "./exhibit.module.css";

/**
 * Sticky header on the wall colour: wordmark, a short text nav, and the show
 * colour Book block bolted to the right edge. Phones open a black index of
 * the page, laid out like a gallery floor plan with numbered rooms.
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
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes; focus stays inside the open sheet; the page behind can't scroll.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !sheet) return;
      const focusable = [toggleRef.current, ...sheet.querySelectorAll<HTMLElement>("a")].filter(Boolean) as HTMLElement[];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Leaving the phone layout closes the sheet.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && setOpen(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      data-scrolled={scrolled || open}
      className={`${styles.header} sticky top-0 z-40 h-[var(--header)] ${open ? "bg-[var(--ex-ink)] text-[var(--ex-wall)]" : "bg-[var(--ex-wall)]"}`}
    >
      <div className="flex h-full items-stretch">
        <a href="#top" className="flex min-w-0 items-center pl-4 pr-3 sm:pl-6 sm:pr-6 lg:pl-10" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>

        <nav aria-label="Main" className="hidden flex-1 items-center gap-8 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className={`${styles.navLink} flex h-full items-center text-[0.9375rem] font-medium`}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-stretch">
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="ex-index"
            onClick={() => setOpen((value) => !value)}
            className="flex min-w-[4rem] items-center justify-center px-3 text-[0.9375rem] font-semibold sm:px-4 lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
          <Block href={bookHref} className="h-full min-w-0 shadow-[0_1px_0_var(--ex-wall)] gap-3 px-4 text-[0.9375rem] sm:gap-4 sm:px-6 lg:min-w-[15rem] lg:text-[1rem]">
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Block>
        </div>
      </div>

      <div
        id="ex-index"
        ref={sheetRef}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Site index"
        className={`${styles.sheet} fixed inset-x-0 bottom-0 top-[var(--header)] z-40 overflow-y-auto bg-[var(--ex-ink)] px-4 pb-10 pt-6 text-[var(--ex-wall)] sm:px-6 lg:hidden`}
      >
        <ul className="border-t border-[color-mix(in_srgb,var(--ex-wall)_22%,transparent)]">
          {links.map((link, index) => (
            <li
              key={link.href}
              style={{ "--i": index } as React.CSSProperties}
              className="border-b border-[color-mix(in_srgb,var(--ex-wall)_22%,transparent)]"
            >
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className="flex min-h-[4.5rem] items-baseline gap-4 py-4"
              >
                <span className={`${mono} w-8 shrink-0 opacity-60`}>{no(index)}</span>
                <span className={`${styles.vinyl} text-[2.5rem]`}>{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <Block href={bookHref} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="mt-8 w-full">
          {bookLabel}
        </Block>
      </div>
    </header>
  );
}
