"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import type { PlatformReviewStatus } from "@glamsite/shared/types";
import { fail, type ActionResult } from "@/lib/business";
import { requireAdmin } from "@/lib/admin";

const STATUSES: PlatformReviewStatus[] = ["pending", "approved", "hidden"];

/**
 * Staff-only: approve or hide an owner's review. Only approved reviews the
 * owner agreed to share can reach the home page, and only once there are
 * enough of them (@glamsite/shared/reviews). The home page picks the change
 * up on its next rebuild (within 6 hours).
 */
export async function setPlatformReviewStatus(input: { businessId: string; status: PlatformReviewStatus }): Promise<ActionResult> {
  await requireAdmin();
  if (!STATUSES.includes(input.status)) return fail("Invalid status.");

  const { error } = await createAdminClient()
    .from("platform_reviews")
    .update({ status: input.status })
    .eq("business_id", input.businessId);
  if (error) {
    console.error("[admin/reviews] update failed", error.message);
    return fail("Something went wrong saving that. Please try again.");
  }
  revalidatePath("/admin/reviews");
  return { ok: true };
}
