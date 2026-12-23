"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Wordmark, type NavLink } from "./parts";
import styles from "./kiln.module.css";

/**
 * A bar of the same glaze the hero is dipped in, so the two read as one pour
 * at the top of the page and the bar stays behind as you scroll. Phones open a
 * bare-clay sheet with the sections set large.
 */
export function Header({ name, logo, links, bookHref, bookLabel }: { name: string; logo: string; links: NavLink[]; bookHref: string; bookLabel: string }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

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

  return (
    <header className="sticky top-0 z-40 h-[var(--header)] bg-[var(--sk-glaze)] text-[var(--sk-on-glaze)]">
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-6 px-5 sm:px-8 lg:px-14">
        <a href="#top" className="flex min-w-0 shrink items-center" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>
        <nav aria-label="Main" className="ml-auto hidden h-full items-center gap-8 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className={`${styles.navLink} flex h-full items-center font-medium`}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-2">
          {links.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="kiln-menu"
              onClick={() => setOpen((value) => !value)}
              className="flex min-h-11 min-w-[4.25rem] items-center justify-center px-3 font-semibold lg:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          ) : null}
          <Button href={bookHref} tone="bare" className="!min-h-11 !px-5 !text-[1rem]">
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>

      {links.length ? (
        <div
          id="kiln-menu"
          ref={sheetRef}
          data-open={open}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`${styles.sheet} ${styles.clay} absolute inset-x-0 top-full z-40 flex h-[calc(100dvh-var(--header))] flex-col overflow-y-auto px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 text-[var(--sk-ink)] sm:px-8 lg:hidden`}
        >
          <ul>
            {links.map((link) => (
              <li key={link.href} className={`border-b ${styles.rule}`}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className={`${styles.display} flex min-h-[4.25rem] items-center text-[2.125rem]`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Button href={bookHref} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="mt-10 w-full">
            {bookLabel}
          </Button>
        </div>
      ) : null}
    </header>
  );
}
