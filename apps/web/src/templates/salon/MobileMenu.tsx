"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import styles from "./salon.module.css";

/** The phone and tablet menu: opens under the header, closes on a choice, Escape, or a tap outside. */
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    // Tabbing past the last link leaves the menu, so close it rather than cover the page.
    const onFocus = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  if (!links.length) return null;
  return (
    <div ref={rootRef} className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="sl-mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className={`${styles.btn} size-11 !p-0`}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>
      {open ? (
        <nav
          id="sl-mobile-menu"
          aria-label="Menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--sl-header))] overflow-y-auto border-b border-t border-[var(--sl-ink)] bg-[var(--sl-cream)]"
        >
          <ul>
            {links.map((link, index) => (
              <li key={link.href} className={index ? "border-t border-[var(--sl-line)]" : ""}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`${styles.title} block px-5 py-4 text-[1.75rem] -outline-offset-4 md:px-8`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
