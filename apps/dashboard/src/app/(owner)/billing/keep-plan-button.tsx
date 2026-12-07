"use client";

import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/use-action";
import { resumeSubscription } from "./actions";

/** Undoes a cancellation any time before the plan actually ends. */
export function KeepPlanButton() {
  const { pending, run } = useAction();
  return (
    <Button className="mt-4" loading={pending} onClick={() => run(resumeSubscription, "Your plan will carry on as normal")}>
      Keep my plan
    </Button>
  );
}
