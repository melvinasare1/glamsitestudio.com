"use client";

import Link from "next/link";
import { MessageCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCOUNT_MANAGER_FIRST_NAME, useAccountManagerChat } from "../account-manager-panel";

/** Own-domain setup is done for the owner by their account manager, so this asks them to get in touch. */
export function DomainHelp({ hasDomain }: { hasDomain: boolean }) {
  const { unavailable, openChat } = useAccountManagerChat();

  return (
    <div className="mt-4 rounded-lg border border-black/8 bg-muted/40 p-4">
      <p className="text-sm font-medium">{hasDomain ? "Want to change your domain?" : "Want to use your own domain?"}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        We&apos;ll connect your domain for you. Contact your account manager, {ACCOUNT_MANAGER_FIRST_NAME}, with the
        domain you&apos;d like to use and we&apos;ll take care of the rest.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" size="sm" onClick={openChat}>
          <MessageCircleIcon /> Chat with {ACCOUNT_MANAGER_FIRST_NAME}
        </Button>
        <Link
          href="/support?topic=domain"
          className="text-sm font-medium text-foreground underline underline-offset-4"
        >
          Send a request instead
        </Link>
      </div>
      {unavailable ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Chat isn&apos;t loaded yet. Use &quot;Send a request instead&quot; and we&apos;ll reply by email.
        </p>
      ) : null}
    </div>
  );
}
