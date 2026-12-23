"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    /** Tawk.to's widget API, set by the chat script in the owner layout. */
    Tawk_API?: {
      maximize?: () => void;
    };
  }
}

// Bless is everyone's account manager for now; revisit once we have more
// than one person doing this (docs/follow-ups.md).
export const ACCOUNT_MANAGER_NAME = "Bless Asare";
export const ACCOUNT_MANAGER_FIRST_NAME = ACCOUNT_MANAGER_NAME.split(" ")[0];

/** Opens the account manager chat; `unavailable` is true when the widget hasn't loaded. */
export function useAccountManagerChat() {
  const [unavailable, setUnavailable] = useState(false);

  function openChat() {
    // Tawk_API exists as an empty object until the widget finishes loading.
    const maximize = window.Tawk_API?.maximize;
    if (typeof maximize !== "function") {
      setUnavailable(true);
      return;
    }
    setUnavailable(false);
    maximize();
  }

  return { unavailable, openChat };
}

export function AccountManagerPanel() {
  const { unavailable, openChat } = useAccountManagerChat();

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-base font-semibold text-brand">
        BA
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{ACCOUNT_MANAGER_NAME}</p>
        <p className="text-sm text-muted-foreground">
          Connecting a domain, importing your price list, or anything else slowing you down: your dedicated
          account manager is here to help you get set up and keep your site running smoothly.
        </p>
        {unavailable ? (
          <p className="mt-1 text-sm text-muted-foreground">
            Chat isn&apos;t loaded yet.{" "}
            <Link href="/support" className="font-medium text-brand underline-offset-4 hover:underline">
              Send a message instead
            </Link>
            .
          </p>
        ) : null}
      </div>
      <Button onClick={openChat} className="shrink-0">
        <MessageCircleIcon /> Chat with {ACCOUNT_MANAGER_FIRST_NAME}
      </Button>
    </div>
  );
}
