"use client";

import { useEffect, useRef } from "react";
import { Arrow, Button, Wordmark, type NavLink } from "./parts";
import styles from "./platform.module.css";

/**
 * The overhead sign: name, sections and Book on one black panel that stays at
 * the top. Phones get the sections as a full-screen direction sign.
 */
export function Header({ name, logo, links, bookHref, bookLabel }: { name: string; logo: string; links: NavLink[]; bookHref: string; bookLabel: string }) {
  const menuRef = useRef<HTMLDialogElement>(null);
  const close = () => menuRef.current?.close();

  // Leaving the phone layout closes the menu.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && menuRef.current?.close();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header className={`${styles.ink} sticky top-0 z-40 h-[var(--header)]`}>
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-4 px-5 sm:px-8 lg:gap-8 lg:px-12">
        <a href="#top" className="flex min-h-11 min-w-0 items-center" aria-label={`${name}, back to top`}>
          <Wordmark name={name} logo={logo} />
        </a>
        <nav aria-label="Main" className="ml-auto hidden h-full items-center gap-7 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
          {links.length ? (
            <button type="button" aria-haspopup="dialog" onClick={() => menuRef.current?.showModal()} className="min-h-11 px-3 font-bold lg:hidden">
              Menu
            </button>
          ) : null}
          <Button href={bookHref} arrow={false} className={styles.btnSmall}>
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>

      <dialog ref={menuRef} aria-label="Menu" className={`${styles.menu} ${styles.ink}`}>
        <div className="flex min-h-full flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8">
          <div className="flex h-[var(--header)] shrink-0 items-center justify-between gap-4">
            <Wordmark name={name} logo={logo} />
            <button type="button" onClick={close} className="-mr-3 min-h-11 px-3 font-bold">
              Close
            </button>
          </div>
          <ul className="mt-2">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close} className={styles.menuLink}>
                  <span className={styles.sign}>{link.label}</span>
                  <Arrow to="down" className="size-7 text-[var(--p8-signal-on-ink)]" />
                </a>
              </li>
            ))}
          </ul>
          <Button href={bookHref} onClick={close} className="mt-auto w-full">
            {bookLabel}
          </Button>
        </div>
      </dialog>
    </header>
  );
}
