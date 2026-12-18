"use client";

import type { PlatformReviewStatus } from "@glamsite/shared/types";
import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/use-action";
import { setPlatformReviewStatus } from "./actions";

export function ReviewStatusButtons({ businessId, status }: { businessId: string; status: PlatformReviewStatus }) {
  const { pending, run } = useAction();
  const set = (next: PlatformReviewStatus, message: string) =>
    run(() => setPlatformReviewStatus({ businessId, status: next }), message);
  return (
    <div className="flex gap-2">
      {status !== "approved" ? (
        <Button size="sm" disabled={pending} onClick={() => set("approved", "Review approved")}>
          Approve
        </Button>
      ) : null}
      {status !== "hidden" ? (
        <Button size="sm" variant="outline" disabled={pending} onClick={() => set("hidden", "Review hidden")}>
          Hide
        </Button>
      ) : null}
    </div>
  );
}
