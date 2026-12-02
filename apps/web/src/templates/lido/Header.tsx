"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Wordmark, type NavLink } from "./parts";
import styles from "./lido.module.css";

/**
 * Sticky cream header: wordmark, the page's sections, and a plum Book
 * button that is always one tap away. On phones the wordmark always shows;
 * from md up it waits until the hero's painted sign scrolls away, so the
 * name is never shown twice. Phones open a full-screen cream menu with the sections in the serif.
 */
export function Header({
  name,
  logo,
  links,
  bookHref,
  bookLabel,
  signId,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  bookHref: string;
  bookLabel: string;
  /** Id of the hero's painted sign: from md up, the wordmark waits until it scrolls away. */
  signId: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signVisible, setSignVisible] = useState(Boolean(signId));
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  useEffect(() => {
    const sign = signId ? document.getElementById(signId) : null;
    if (!sign) {
      setSignVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setSignVisible(entry.isIntersecting), {
      rootMargin: "-72px 0px 0px 0px",
    });
    observer.observe(sign);
    return () => observer.disconnect();
  }, [signId]);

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
    <header
      data-scrolled={scrolled && !open}
      className={`${styles.header} sticky top-0 z-40 h-[var(--header)] bg-[var(--lido-cream)]`}
    >
      <div className="mx-auto flex h-full max-w-[1360px] items-center px-5 sm:px-8 lg:px-12">
        <a
          href="#top"
          data-show={open || !signVisible}
          className={`${styles.mark} flex min-w-0 shrink-0 items-center overflow-hidden py-2`}
          aria-label={`${name}, back to top`}
        >
          <Wordmark name={name} logo={logo} />
        </a>

        <nav aria-label="Main" className="hidden h-full flex-1 items-center gap-8 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className={`${styles.navLink} flex h-full items-center text-[0.9688rem]`}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="lido-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex min-h-11 min-w-[4.25rem] items-center justify-center px-3 text-[0.9688rem] font-semibold lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
          <Button href={bookHref} arrow={false} className="!min-h-11 !px-4 !text-[0.9375rem] sm:!px-5">
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>

      <div
        id="lido-menu"
        ref={sheetRef}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`${styles.sheet} fixed inset-x-0 bottom-0 top-[var(--header)] z-40 flex flex-col overflow-y-auto border-t border-[color-mix(in_srgb,var(--lido-ink)_10%,transparent)] bg-[var(--lido-cream)] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 lg:hidden`}
      >
        <ul>
          {links.map((link, index) => (
            <li key={link.href} style={{ "--i": index } as React.CSSProperties} className="border-b border-[color-mix(in_srgb,var(--lido-ink)_10%,transparent)]">
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className={`${styles.serif} flex min-h-[4.5rem] items-center text-[2.125rem]`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <Button href={bookHref} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="mt-auto w-full">
          {bookLabel}
        </Button>
      </div>
    </header>
  );
}
