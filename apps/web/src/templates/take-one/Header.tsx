"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Wordmark, type NavLink } from "./parts";
import styles from "./takeone.module.css";

/** The section now on screen, so the timeline can mark it. */
function useCurrentScene(links: NavLink[]) {
  const [current, setCurrent] = useState("");
  const ids = links.map((link) => link.href).join(" ");
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let found = "";
      for (const href of ids.split(" ")) {
        const section = href ? document.getElementById(href.slice(1)) : null;
        const box = section?.getBoundingClientRect();
        const line = window.innerHeight * 0.4;
        if (box && box.top <= line && box.bottom > line) found = href;
      }
      setCurrent(found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);
  return current;
}

/**
 * Sticky header in the dark of the screening room. Its bottom edge is the
 * film's timeline: a playhead line runs along it as the page scrolls, and the
 * scene on screen is lit in the navigation. Phones get a scene list.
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
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const current = useCurrentScene(links);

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
    <header className={`${styles.header} sticky top-0 z-40 h-[var(--header)]`}>
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <a href="#top" className="flex min-h-11 min-w-0 shrink items-center overflow-hidden" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>

        <nav aria-label="Main" className="ml-auto hidden h-full items-center gap-8 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} aria-current={current === link.href ? "true" : undefined} className={`${styles.navLink} flex h-full items-center`}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3 lg:ml-2">
          {links.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="take-one-menu"
              onClick={() => setOpen((value) => !value)}
              className="flex min-h-11 min-w-[4.25rem] items-center justify-center px-3 font-semibold lg:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          ) : null}
          <Button href={bookHref} className={styles.btnSmall}>
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>
      <span aria-hidden className={styles.playhead} />

      {links.length ? (
        <div
          id="take-one-menu"
          ref={sheetRef}
          data-open={open}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`${styles.sheet} absolute inset-x-0 top-full z-40 flex h-[calc(100dvh-var(--header))] flex-col overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 lg:hidden`}
        >
          <ul>
            {links.map((link) => (
              <li key={link.href} className={styles.rule}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  aria-current={current === link.href ? "true" : undefined}
                  className={`${styles.title} ${styles.sheetLink} flex min-h-[4.25rem] items-center`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Button href={bookHref} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="mt-8 w-full">
            {bookLabel}
          </Button>
        </div>
      ) : null}
    </header>
  );
}
