"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
import { Button, Wordmark, label, type NavLink } from "./parts";
import styles from "./atelier.module.css";

/**
 * Sticky header. While the hero's brand field is behind it the header is
 * see-through with the field's text colour; once the hero scrolls away it
 * turns solid paper. Phones get a full-screen menu on the brand colour.
 */
export function Header({
  name,
  logo,
  links,
  bookHref,
  bookLabel,
  phone,
  phoneHref,
  heroId,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  bookHref: string;
  bookLabel: string;
  phone: string;
  phoneHref: string | null;
  /** Id of the hero; null when the page starts without one. */
  heroId: string | null;
}) {
  const [overHero, setOverHero] = useState(Boolean(heroId));
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  // The sheet starts where the header ends (a banner above the site can push the header down).
  const [sheetTop, setSheetTop] = useState(64);
  // Only at the very top is the header see-through on wide screens; once the
  // page moves, hero text would slide under it, so it takes the brand colour.
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!heroId) return;
    const hero = document.getElementById(heroId);
    if (!hero) return;
    // The header is 64px tall: it's "over the hero" until the hero's bottom passes it.
    const observer = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px",
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroId]);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    setSheetTop(headerRef.current?.getBoundingClientRect().bottom ?? 64);
    sheetRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab" || !sheetRef.current) return;
      // Keep focus inside the open menu (sheet links + the close button).
      const focusable = [toggleRef.current, ...sheetRef.current.querySelectorAll<HTMLElement>("a")].filter(
        (el): el is HTMLElement => Boolean(el),
      );
      const index = focusable.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? index - 1 : index + 1;
      event.preventDefault();
      focusable[(next + focusable.length) % focusable.length]?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const clear = overHero && !open;

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.header} sticky top-0 z-40 ${
          open
            ? "bg-[var(--at-brand)] text-[var(--at-on-brand)]"
            : clear
              ? `bg-[var(--at-brand)] text-[var(--at-on-brand)] ${atTop ? "lg:bg-transparent" : ""}`
              : "bg-[var(--at-paper)] text-[var(--at-ink)] shadow-[0_1px_0_var(--at-rule)]"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center gap-6 px-4 sm:px-6 lg:px-10">
          <a href="#top" onClick={close} className="flex min-h-11 min-w-0 flex-1 items-center lg:flex-none">
            <Wordmark name={name} logo={logo} />
          </a>

          <nav aria-label="Main" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-7">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`${label} relative flex min-h-11 items-center after:absolute after:inset-x-0 after:bottom-2.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <Button
            href={bookHref}
            tone={clear || open ? "light" : "brand"}
            className="!min-h-11 !gap-2 !px-4 !py-2.5 sm:!px-5"
          >
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>

          <button
            ref={toggleRef}
            type="button"
            className={`${label} -mr-2 flex min-h-11 items-center gap-2 px-2 lg:hidden`}
            aria-expanded={open}
            aria-controls="atelier-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span aria-hidden className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0.5"}`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-2.5"}`}
              />
            </span>
          </button>
        </div>
      </header>

      <div
        id="atelier-menu"
        ref={sheetRef}
        data-open={open}
        aria-hidden={!open}
        style={{ top: sheetTop }}
        className={`${styles.menuSheet} fixed inset-x-0 bottom-0 z-30 flex flex-col overflow-y-auto bg-[var(--at-brand)] px-4 pb-8 pt-6 text-[var(--at-on-brand)] sm:px-6 lg:hidden`}
      >
        <nav aria-label="Mobile">
          <ul className="border-t border-[color-mix(in_srgb,currentColor_22%,transparent)]">
            {links.map((link, index) => (
              <li
                key={link.href}
                style={{ "--i": index } as React.CSSProperties}
                className="border-b border-[color-mix(in_srgb,currentColor_22%,transparent)]"
              >
                <a
                  href={link.href}
                  onClick={close}
                  tabIndex={open ? 0 : -1}
                  className="flex min-h-[4.25rem] items-center font-[family-name:var(--at-heading)] text-[2.25rem] leading-none [font-stretch:var(--at-heading-stretch)]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto flex flex-col gap-4 pt-10">
          <a
            href={bookHref}
            onClick={close}
            tabIndex={open ? 0 : -1}
            className={`${styles.button} w-full justify-center`}
            data-tone="light"
          >
            {bookLabel}
          </a>
          {phoneHref ? (
            <a
              href={phoneHref}
              tabIndex={open ? 0 : -1}
              className={`${label} flex min-h-11 items-center justify-center gap-2`}
            >
              <Phone className="size-4" aria-hidden /> {phone}
            </a>
          ) : null}
        </div>
      </div>
    </>
  );
}
