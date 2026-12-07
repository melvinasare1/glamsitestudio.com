"use client";

import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/use-action";
import { removeLegacyBookingAddon } from "./actions";

/** Removes the old booking add-on charge. Booking stays on: it's included in every plan now. */
export function RemoveLegacyBookingAddonButton() {
  const { pending, run } = useAction();
  return (
    <Button
      variant="outline"
      size="sm"
      loading={pending}
      onClick={() => run(removeLegacyBookingAddon, "Old booking charge removed. Booking stays on.")}
    >
      Remove old booking charge
    </Button>
  );
}
