"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Wordmark, primaryButton, secondaryButton } from "./brand";
import { marketingNav, ownerLoginHref, ownerSignupHref } from "./nav";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-espresso/[0.06] bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[82rem] items-center justify-between gap-4 px-5 py-3.5 md:px-8">
        <Link href="/" className="text-espresso" aria-label="Glam Site Studios home">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium text-smoke lg:flex">
          {marketingNav.map((link) => (
            <a key={link.href} href={link.href} className="nav-link transition-colors hover:text-espresso">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a
            href={ownerLoginHref()}
            className="hidden px-3 py-2 text-sm font-medium text-smoke transition-colors hover:text-espresso lg:inline-flex"
          >
            Log in
          </a>
          <a href={ownerSignupHref()} className={`${primaryButton} hidden px-5 py-2.5 text-sm sm:inline-flex`}>
            Get started for $1
          </a>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-espresso lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="h-[calc(100dvh-4.4rem)] overflow-y-auto border-t border-line bg-ivory px-5 pb-8 pt-4 lg:hidden"
        >
          {marketingNav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="block border-b border-line py-4 text-2xl font-bold tracking-[-0.03em] text-espresso"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="mt-8 grid gap-3">
            <a href={ownerSignupHref()} className={`${primaryButton} px-5 py-4 text-base`}>
              Get started for $1
            </a>
            <a href={ownerLoginHref()} className={`${secondaryButton} px-5 py-4 text-base`}>
              Log in
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
