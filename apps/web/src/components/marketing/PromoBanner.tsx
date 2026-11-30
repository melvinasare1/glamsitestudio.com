"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { ownerSignupHref } from "./nav";

export function PromoBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-plum text-white">
      <div className="mx-auto flex max-w-[82rem] items-center justify-between gap-4 px-5 py-3 md:px-8">
        <p className="text-sm">
          <a href={ownerSignupHref()} className="font-semibold underline underline-offset-2">
            Start for $1
          </a>{" "}
          — offer ends December 31, 2026.
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
