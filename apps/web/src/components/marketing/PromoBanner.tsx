"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { ownerSignupHref } from "./nav";

export function PromoBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-night text-ivory">
      <div className="mx-auto flex max-w-[82rem] items-center justify-between gap-4 px-5 py-2.5 md:px-8">
        <p className="text-[13px] leading-snug sm:text-sm">
          <span className="font-editorial text-base italic text-champagne sm:text-lg">Your first month for $1</span>
          <span className="text-ivory/75"> on any plan. Offer ends December 31, 2026. </span>
          <a
            href={ownerSignupHref()}
            className="font-semibold underline decoration-champagne/60 underline-offset-4 transition-colors hover:decoration-champagne"
          >
            Get started
          </a>
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss offer banner"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ivory/60 transition-colors hover:bg-white/10 hover:text-ivory"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
