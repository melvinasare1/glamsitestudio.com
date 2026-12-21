"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Wordmark, type Department } from "./parts";
import styles from "./ca.module.css";

/**
 * The page header, kept like a magazine's running head: the name on the
 * left, the department you're reading in the middle (it changes as you
 * scroll), the sections and a Book button on the right. On phones a
 * "Contents" button opens the issue's contents page full screen.
 */
export function Header({
  name,
  logo,
  departments,
  navIds,
  bookHref,
  bookLabel,
}: {
  name: string;
  logo: string;
  /** Every department, for the running head and the phone contents. */
  departments: Department[];
  /** The departments the wide-screen header links to, kept short. */
  navIds: string[];
  bookHref: string;
  bookLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The running head follows whichever department crosses the upper third of the screen.
  useEffect(() => {
    const sections = departments
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => node !== null);
    if (!sections.length) return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        const first = sections.find((node) => visible.get(node.id));
        setCurrent(first ? first.id : null);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [departments]);

  // Escape closes; focus stays inside the open sheet; the page behind can't scroll.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Wait a frame so the sheet is visible before it takes focus.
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

  // Leaving the phone layout closes the sheet.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && setOpen(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const running = departments.find((item) => item.id === current);

  return (
    <header
      data-scrolled={scrolled && !open}
      className={`${styles.header} sticky top-0 z-40 h-[var(--header)] border-b border-[var(--ca-ink)] bg-[var(--ca-paper)]`}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-4 px-5 sm:px-8 lg:px-12">
        <a href="#top" className="flex min-w-0 shrink items-center py-2" aria-label={`${name}, back to the cover`}>
          <Wordmark name={name} logo={logo} />
        </a>

        <p
          aria-hidden
          data-show={Boolean(running)}
          className={`${styles.running} ${styles.kicker} hidden min-w-0 truncate border-l border-[var(--ca-ink)] pl-4 md:block`}
        >
          {running ? (
            <>
              <span className={styles.tabular}>No. {running.number}</span>
              <span className="px-2">·</span>
              {running.department}
            </>
          ) : null}
        </p>

        <nav aria-label="Main" className="ml-auto hidden h-full items-center gap-7 lg:flex">
          {departments
            .filter((item) => navIds.includes(item.id))
            .map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={current === item.id ? "true" : undefined}
                className={`${styles.navLink} ${styles.kicker} flex h-full items-center !text-[1rem]`}
              >
                {item.label}
              </a>
            ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:ml-4">
          {departments.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="ca-contents"
              onClick={() => setOpen((value) => !value)}
              className={`${styles.kicker} flex min-h-11 items-center justify-center px-2 !text-[1rem] lg:hidden`}
            >
              {open ? "Close" : "Contents"}
            </button>
          ) : null}
          <Button href={bookHref} arrow={false} flat className="!min-h-11 !px-4 !text-[1.0625rem]">
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">{bookLabel}</span>
          </Button>
        </div>
      </div>

      <div
        id="ca-contents"
        ref={sheetRef}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Contents"
        className={`${styles.sheet} fixed inset-x-0 bottom-0 top-[var(--header)] z-40 flex flex-col overflow-y-auto bg-[var(--ca-paper)] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:hidden`}
      >
        <p className={styles.kicker}>In this issue</p>
        <div aria-hidden className={`${styles.doubleRule} mt-2`} />
        <ol className="mt-2">
          {departments.map((item) => (
            <li key={item.id} className="border-b border-[color-mix(in_srgb,var(--ca-ink)_18%,transparent)]">
              <a
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className="grid min-h-[4.25rem] grid-cols-[3rem_1fr] items-center gap-x-3 py-2"
              >
                <span className={`${styles.display} ${styles.contentsNumber} ${styles.tabular} text-[2rem] !font-black`}>{item.number}</span>
                <span>
                  <span className={`${styles.display} ${styles.upper} block text-[2rem]`}>{item.label}</span>
                  <span className={`${styles.text} block text-[0.9375rem] italic opacity-75`}>{item.department}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
        <Button href={bookHref} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="mt-auto w-full">
          {bookLabel}
        </Button>
      </div>
    </header>
  );
}
