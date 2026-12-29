"use client";

import { useEffect, useRef, useState } from "react";
import { BookButton, Wordmark, type NavLink } from "./parts";
import styles from "./luxe.module.css";

/**
 * Clear over the opening photo, solid once the page moves. Booking stays in
 * the bar at every size; below 1024px the section links open as a full sheet.
 */
export function Header({
  name,
  logo,
  links,
  bookHref,
  bookLabel,
  overHero,
  overPhoto,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  bookHref: string;
  bookLabel: string;
  /** The hero runs up behind the bar. */
  overHero: boolean;
  /** ...and it has a photo, so the bar's text must read on that. */
  overPhoto: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mark = markRef.current;
    if (!mark) return;
    const observer = new IntersectionObserver(([entry]) => setAtTop(entry.isIntersecting));
    observer.observe(mark);
    return () => observer.disconnect();
  }, []);

  // Escape closes; focus stays in the bar and its open sheet; the page behind can't scroll.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [...(headerRef.current?.querySelectorAll<HTMLElement>("a, button") ?? [])].filter((item) => item.offsetParent !== null);
      const [first, last] = [items[0], items[items.length - 1]];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const clear = overHero && atTop && !open;

  return (
    <>
      <span ref={markRef} aria-hidden className={styles.topMark} />
      <header ref={headerRef} className={`${styles.header} ${clear ? styles.headerClear : ""} ${clear && overPhoto ? styles.headerOnPhoto : ""}`}>
        <div className={styles.headerRow}>
          <a href="#top" onClick={() => setOpen(false)} className={styles.home} aria-label={`${name}, back to top`}>
            <Wordmark name={name} logo={logo} />
          </a>
          {links.length ? (
            <nav aria-label="Main" className={styles.nav}>
              {links.map((link) => (
                <a key={link.href} href={link.href} className={styles.navLink}>
                  {link.label}
                </a>
              ))}
            </nav>
          ) : null}
          <BookButton href={bookHref} label={bookLabel.length > 18 ? "Book now" : bookLabel} className={styles.headerBook} onClick={() => setOpen(false)} />
          {links.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="lx-menu"
              onClick={() => setOpen((value) => !value)}
              className={styles.menuToggle}
            >
              {open ? "Close" : "Menu"}
            </button>
          ) : null}
        </div>
        {links.length ? (
          <nav id="lx-menu" aria-label="Menu" hidden={!open} className={styles.sheet}>
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={() => setOpen(false)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>
    </>
  );
}
