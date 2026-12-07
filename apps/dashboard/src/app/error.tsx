"use client";

import { useEffect } from "react";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/ui/button";

/**
 * Catches anything a dashboard page throws, so owners see a way forward
 * instead of Next's bare error screen. The real error is logged on the
 * server; `digest` links this screen to that log line.
 */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[dashboard] page error", error.digest ?? error.message);
  }, [error]);

  return (
    <AuthFrame kicker="Glam Site Studios" title="Something went wrong">
      <p className="mt-6 text-sm text-ink-700">
        This page couldn&apos;t load. Try again, and if it keeps happening, contact us
        {error.digest ? (
          <>
            {" "}
            and quote <span className="font-mono">{error.digest}</span>
          </>
        ) : null}
        .
      </p>
      <div className="mt-6 flex items-center gap-4 text-sm">
        <Button type="button" size="sm" onClick={reset}>
          Try again
        </Button>
        <a href="/" className="font-medium underline underline-offset-4">
          Go to your dashboard
        </a>
      </div>
    </AuthFrame>
  );
}
