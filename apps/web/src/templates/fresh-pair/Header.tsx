"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark, externalProps, type NavLink } from "./parts";
import styles from "./freshpair.module.css";

/**
 * A plain strip with the name and the page's sections, each beside an eyelet
 * that fills while you're in it. Booking is the pull tab: a stitched loop
 * that hangs below the strip and stays there the whole way down.
 */
export function Header({ name, logo, links, bookHref, bookLabel }: { name: string; logo: string; links: NavLink[]; bookHref: string; bookLabel: string }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const targets = links.map((link) => link.href.slice(1)).join("|");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setCurrent(href);
          else setCurrent((value) => (value === href ? "" : value));
        }
      },
      { rootMargin: "-35% 0px -64% 0px" }
    );
    for (const id of targets.split("|")) {
      const section = id ? document.getElementById(id) : null;
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [targets]);

  // Escape closes; focus stays in the header and its open menu; the page behind can't scroll.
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
      const focusable = [...(headerRef.current?.querySelectorAll<HTMLElement>("a, button") ?? [])].filter((item) => item.offsetParent !== null);
      const [first, last] = [focusable[0], focusable[focusable.length - 1]];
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

  return (
    <header ref={headerRef} className={`${styles.header} sticky top-0 z-40 h-[var(--header)]`}>
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-4 px-5 sm:px-8 lg:gap-8 lg:px-12">
        <a href="#top" onClick={() => setOpen(false)} className="flex min-h-11 min-w-0 items-center" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} aria-current={current === link.href ? "true" : undefined} className={styles.navLink}>
              <span aria-hidden className={styles.eyelet} />
              {link.label}
            </a>
          ))}
        </nav>

        {links.length ? (
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="fresh-pair-menu"
            onClick={() => setOpen((value) => !value)}
            className="ml-auto min-h-11 shrink-0 px-2 text-[1rem] font-bold lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        ) : (
          <span className="ml-auto lg:hidden" />
        )}

        <a href={bookHref} {...externalProps(bookHref)} onClick={() => setOpen(false)} className={`${styles.pullTab} shrink-0 self-start`}>
          <span className="sm:hidden">Book</span>
          <span className="hidden sm:inline">{bookLabel}</span>
        </a>
      </div>

      {links.length ? (
        <nav id="fresh-pair-menu" aria-label="Menu" hidden={!open} className={`${styles.sheet} absolute inset-x-0 top-full overflow-y-auto px-5 pb-10 pt-8 sm:px-8 lg:hidden`}>
          <ul className={styles.laces}>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)} className={`${styles.mold} ${styles.sheetLink}`}>
                  <span aria-hidden className={styles.eyelet} />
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
