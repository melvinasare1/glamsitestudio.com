"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Wordmark, type NavLink } from "./parts";
import styles from "./sideb.module.css";

/**
 * Getting around. The header is plain and scrolls away with the hero; after
 * that a deck docks to the bottom of the screen, like the transport bar on a
 * player: which part of the page is on, how far through it you are, the way
 * to every other part, and Book. On phones that puts all of it under the
 * thumb. The menu is a native dialog, so focus, Escape and the page behind
 * it are handled by the browser.
 */
export function Nav({
  name,
  logo,
  links,
  bookHref,
  bookLabel,
  hasHero,
}: {
  name: string;
  logo: string;
  links: NavLink[];
  bookHref: string;
  bookLabel: string;
  hasHero: boolean;
}) {
  const [docked, setDocked] = useState(!hasHero);
  const [current, setCurrent] = useState<string | null>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Every section counts, linked or not, so the deck never names one you have already left.
    const sections = [...document.querySelectorAll<HTMLElement>("#main > section[id]")];
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.5;
      const hero = document.getElementById("top");
      setDocked(!hasHero || !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.35);
      let on: string | null = null;
      for (const section of sections) if (section.getBoundingClientRect().top <= line) on = `#${section.id}`;
      setCurrent(on);
      const length = document.documentElement.scrollHeight - window.innerHeight;
      deckRef.current?.style.setProperty("--played", String(length > 0 ? Math.min(1, window.scrollY / length) : 0));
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
  }, [hasHero]);

  // Leaving the phone layout closes the menu.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && menuRef.current?.close();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const openMenu = () => menuRef.current?.showModal();
  const closeMenu = () => menuRef.current?.close();
  const currentLabel = links.find((link) => link.href === current)?.label ?? "Menu";

  return (
    <>
      <header className={styles.header}>
        <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-5 py-4 sm:px-8 lg:px-12 lg:py-6">
          <a href="#main" aria-label={name} className="flex min-h-11 min-w-0 items-center">
            <Wordmark name={name} logo={logo} />
          </a>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-8 lg:flex">
            {links.map((link) => (
              <a key={link.href} href={link.href} className={styles.navLink}>
                {link.label}
              </a>
            ))}
          </nav>
          {links.length ? (
            <button type="button" aria-haspopup="dialog" onClick={openMenu} className={`${styles.navLink} ${styles.phoneOnly} ml-auto px-1`}>
              Menu
            </button>
          ) : null}
        </div>
      </header>

      <div ref={deckRef} data-on={docked} className={styles.deck}>
        <span aria-hidden className={styles.played} />
        <div className="mx-auto flex h-full max-w-[1400px] items-center gap-4 px-3 pl-5 sm:px-8 lg:px-12">
          {links.length ? (
            <button type="button" aria-haspopup="dialog" aria-label={`Menu. Now on ${currentLabel}`} onClick={openMenu} className={`${styles.now} ${styles.phoneOnly}`}>
              <svg viewBox="0 0 20 14" aria-hidden className="h-3.5 w-5 shrink-0 fill-none stroke-current" strokeWidth="2" strokeLinecap="round">
                <path d="M1 2h18M1 12h11" />
              </svg>
              {currentLabel}
            </button>
          ) : null}
          <a href="#main" className="hidden min-h-11 items-center lg:flex">
            <span className={`${styles.display} text-[1.125rem]`}>{name}</span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <a key={link.href} href={link.href} aria-current={current === link.href ? "true" : undefined} className={styles.navLink}>
                {link.label}
              </a>
            ))}
          </nav>
          <Button href={bookHref} className="ml-auto !min-h-11 !px-5 lg:ml-3">
            {bookLabel}
          </Button>
        </div>
      </div>

      {links.length ? (
        <dialog
          ref={menuRef}
          aria-label="Menu"
          onClick={(event) => event.target === event.currentTarget && closeMenu()}
          className={`${styles.menu} ${styles.curtain}`}
        >
          <div className="flex min-h-full flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
            <button type="button" onClick={closeMenu} className={`${styles.navLink} self-end px-1`}>
              Close
            </button>
            <ul className="mt-auto grid gap-1">
              {links.map((link, index) => (
                <li key={link.href}>
                  <a href={link.href} onClick={closeMenu} className={styles.menuLink} data-beat={index % 2 ? "short" : "long"}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <Button href={bookHref} onClick={closeMenu} className="mt-8 w-full">
              {bookLabel}
            </Button>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
