"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Stroke, Wordmark, type NavLink } from "./parts";
import type { Pigment } from "./pigment";
import styles from "./study.module.css";

/**
 * Sticky header: the name, the page's sections (each gets a brush of accent
 * color on hover) and Book. Phones open a full-screen stack of translucent
 * color sheets, one per section, each overlapping the last.
 */
export function Header({
  name,
  logo,
  links,
  pigments,
  accent,
  bookHref,
  bookLabel,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  pigments: Pigment[];
  accent: string;
  bookHref: string;
  bookLabel: string;
}) {
  const [open, setOpen] = useState(false);
  // Where the header ends right now; it sits lower while something (like the demo bar) is above it.
  const [menuTop, setMenuTop] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Escape closes; focus stays inside the open menu; the page behind can't scroll.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // A frame later: the sheet can't take focus until it has become visible.
    const frame = requestAnimationFrame(() => sheet?.querySelector<HTMLElement>("a")?.focus());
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
      cancelAnimationFrame(frame);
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
    <header ref={headerRef} className="sticky top-0 z-40 h-[var(--header)] bg-[var(--cs-bench)]">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-5 sm:px-8 lg:px-14">
        <a href="#top" className="flex min-h-11 min-w-0 shrink items-center" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>

        <nav aria-label="Main" className="ml-auto hidden h-full items-center gap-2 lg:flex">
          {links.map((link, index) => (
            <a key={link.href} href={link.href} className={`${styles.navLink} relative isolate flex min-h-11 items-center px-4 font-medium`}>
              <Stroke color={accent} variant={index} className={`${styles.navStroke} inset-x-0 inset-y-1 -z-10 h-9 w-full`} />
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
          {links.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="study-menu"
              onClick={() => {
                setMenuTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
                setOpen((value) => !value);
              }}
              className="flex min-h-11 min-w-[4rem] items-center justify-center px-2 font-semibold lg:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          ) : null}
          <Button href={bookHref} arrow={false} className={styles.btnSmall}>
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>

      {links.length ? (
        <div
          id="study-menu"
          ref={sheetRef}
          data-open={open}
          style={{ top: menuTop }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`${styles.menu} fixed inset-x-0 bottom-0 z-40 flex flex-col overflow-y-auto bg-[var(--cs-bench)] lg:hidden`}
        >
          <ul className="flex flex-1 flex-col">
            {links.map((link, index) => {
              const sheet = pigments[index % pigments.length];
              return (
                <li key={link.href} className={`${styles.menuSheet} flex flex-1`} style={{ "--i": index } as React.CSSProperties}>
                  <span aria-hidden className={`${styles.blend} absolute inset-x-0 -bottom-5 top-0`} style={{ background: sheet.color }} />
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    style={{ color: sheet.text }}
                    className={`${styles.display} relative z-10 flex w-full items-center px-5 pt-4 text-[2.25rem] sm:px-8`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-10 sm:px-8">
            <Button href={bookHref} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="w-full">
              {bookLabel}
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
