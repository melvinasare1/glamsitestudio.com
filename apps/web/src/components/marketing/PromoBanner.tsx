"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { ownerSignupHref } from "./nav";

export function PromoBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-night text-white">
      <div className="mx-auto flex min-h-[58px] max-w-[82rem] items-center justify-center px-12 py-3 text-center md:px-16">
        <p className="text-[11px] font-bold uppercase leading-relaxed tracking-[0.09em] text-white sm:text-xs">
          <span>Your first month for $1 on any plan.</span>{" "}
          <span>Offer ends December 31, 2026.</span>{" "}
          <a
            href={ownerSignupHref()}
            className="font-extrabold text-white underline decoration-white underline-offset-4 transition-opacity hover:opacity-75"
          >
            Get started
          </a>
        </p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss offer banner"
        className="absolute right-3 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 sm:right-5"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
