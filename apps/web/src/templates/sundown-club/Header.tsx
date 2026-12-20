"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { Button, Wordmark, type NavLink } from "./parts";
import styles from "./sundown.module.css";

/**
 * Sticky white header: the name in motel script, the page's sections and a
 * sun-yellow Book plate that is always one tap away. Phones open a full-screen
 * pool-tile menu where each section is a wayfinding plate.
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

  // Escape closes; focus stays inside the open menu; the page behind can't scroll.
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

  // Leaving the phone layout closes the menu.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && setOpen(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const tones = ["bg-[var(--sc-sun)] text-[var(--sc-on-sun)]", "bg-[var(--sc-chalk)] text-[var(--sc-navy)]", "bg-[var(--sc-persimmon)] text-[var(--sc-on-persimmon)]"];

  return (
    <header data-scrolled={scrolled && !open} className={`${styles.header} sticky top-0 z-40 h-[var(--header)] bg-[var(--sc-chalk)]`}>
      <div className="mx-auto flex h-full max-w-[1320px] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <a href="#top" className="flex min-w-0 shrink items-center overflow-hidden" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>

        <nav aria-label="Main" className="hidden h-full flex-1 items-center justify-center gap-8 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className={`${styles.navLink} flex h-full items-center text-[1rem]`}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3 lg:ml-0">
          {links.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="sundown-menu"
              onClick={() => setOpen((value) => !value)}
              className="flex min-h-11 min-w-[4.25rem] items-center justify-center px-3 text-[1rem] font-bold lg:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          ) : null}
          <Button href={bookHref} arrow={false} className="!min-h-11 !px-4 !text-[0.9688rem] sm:!px-5">
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>

      {links.length ? (
        <div
          id="sundown-menu"
          ref={sheetRef}
          data-open={open}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`${styles.sheet} ${styles.tiles} fixed inset-x-0 bottom-0 top-[var(--header)] z-40 flex flex-col overflow-y-auto border-t-2 border-[var(--sc-navy)] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:hidden`}
        >
          <ul className="grid gap-4">
            {links.map((link, index) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className={`${styles.plate} ${tones[index % tones.length]}`}
                >
                  <span className={`${styles.sign} text-[1.75rem]`}>{link.label}</span>
                  <ArrowDown aria-hidden className={`${styles.plateArrow} size-6`} strokeWidth={2.5} />
                </a>
              </li>
            ))}
          </ul>
          <Button href={bookHref} tone="navy" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="mt-auto w-full">
            {bookLabel}
          </Button>
        </div>
      ) : null}
    </header>
  );
}
