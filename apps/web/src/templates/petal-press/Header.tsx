"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { externalProps, Wordmark, type NavLink } from "./parts";
import styles from "./petal.module.css";

/**
 * A strip of paper across the top of the page. Booking is a solid block of
 * ink at its right-hand end, the full height of the strip, on every screen.
 * On phones the section list opens as one coloured sheet (a native dialog,
 * so focus, Escape and the inert page behind come from the browser).
 */
export function Header({
  name,
  logo,
  links,
  bookHref,
  bookLabel,
  art,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  bookHref: string;
  bookLabel: string;
  /** The flower printed on the phone menu. */
  art: React.ReactNode;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  // Leaving the phone layout closes the menu.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && menu.current?.close();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header className={`${styles.header} sticky top-0 z-40 flex h-[var(--header)] items-stretch bg-[var(--pp-paper)] pl-5 sm:pl-8 lg:pl-12`}>
      <a href="#top" aria-label={`${name}, back to top`} className="mr-auto flex min-w-0 items-center pr-3">
        <Wordmark name={name} logo={logo} />
      </a>
      <nav aria-label="Main" className="hidden items-stretch gap-8 pr-9 lg:flex">
        {links.map((link) => (
          <a key={link.href} href={link.href} className={`${styles.navLink} flex items-center font-semibold`}>
            <span>{link.label}</span>
          </a>
        ))}
      </nav>
      {links.length ? (
        <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className="shrink-0 px-4 font-semibold lg:hidden">
          Menu
        </button>
      ) : null}
      <a href={bookHref} {...externalProps(bookHref)} className={`${styles.bookTab} flex shrink-0 items-center px-5 text-[1.375rem] sm:px-8 sm:text-[1.5rem]`}>
        <span className="sm:hidden">Book</span>
        <span className="hidden sm:inline">{bookLabel}</span>
      </a>

      <dialog
        ref={menu}
        aria-label="Menu"
        className={`${styles.menu} fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-[var(--pp-accent)] p-0 text-[var(--pp-on-accent)] lg:hidden`}
      >
        <div className="relative flex min-h-full flex-col overflow-hidden px-5 pb-8 sm:px-8">
          <div className="flex h-[var(--header)] items-center justify-end">
            <button type="button" onClick={close} className="-mr-3 flex min-h-11 items-center gap-2 px-3 font-semibold">
              Close <X aria-hidden className="size-5" strokeWidth={2.5} />
            </button>
          </div>
          <ul className="relative z-10 mt-2">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close} className={`${styles.block} block py-2 text-[clamp(2.75rem,13vw,4.5rem)]`}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 w-[24rem]">
            {art}
          </div>
        </div>
      </dialog>
    </header>
  );
}
