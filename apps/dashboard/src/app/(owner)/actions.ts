"use server";

import { revalidatePath } from "next/cache";
import { platformReviewStaffNotifyEmail, sendEmail } from "@glamsite/shared/email";
import { REVIEW_QUOTE_MAX } from "@glamsite/shared/reviews";
import { dbError, fail, ownerContext, type ActionResult } from "@/lib/business";

/**
 * Publish or unpublish the site. Going live for the first time happens
 * through startLaunchCheckout ($1 for the first month) — this only re-checks the
 * subscription so an owner can't flip status=live by calling the action
 * directly without ever paying. Once launched, toggling on/off here is free.
 */
export async function setPublished(live: boolean): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (live && !ctx.business.name.trim()) return fail("Add your business name first.");

  if (live) {
    const { data: billingRow } = await ctx.supabase
      .from("business_billing")
      .select("subscription_status")
      .eq("business_id", ctx.business.id)
      .maybeSingle();
    const status = billingRow?.subscription_status;
    if (status !== "active" && status !== "trialing") {
      return fail("Launch your site from Billing first. $1 for your first month of hosting.");
    }
  }

  const { error } = await ctx.supabase
    .from("businesses")
    .update(
      live
        ? { status: "live", published_at: ctx.business.publishedAt ?? new Date().toISOString() }
        : { status: "draft" }
    )
    .eq("id", ctx.business.id);
  if (error) return dbError("set published", error);

  revalidatePath("/", "layout");
  return { ok: true };
}

/**
 * The owner's review of Glam Site Studios (see @glamsite/shared/reviews).
 * Saved as pending; staff approve it in /admin/reviews before it can appear
 * on our home page, and only if the owner ticked "share publicly".
 */
export async function submitPlatformReview(input: {
  rating: number;
  quote: string;
  reviewerName: string;
  reviewerRole: string;
  sharePublicly: boolean;
}): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const rating = Math.round(Number(input.rating));
  const quote = input.quote.trim();
  const reviewerName = input.reviewerName.trim();
  const reviewerRole = input.reviewerRole.trim();
  if (!(rating >= 1 && rating <= 5)) return fail("Choose a star rating.");
  if (!quote) return fail("Write a line or two about your experience.");
  if (quote.length > REVIEW_QUOTE_MAX) return fail(`Keep your review under ${REVIEW_QUOTE_MAX} characters.`);
  if (!reviewerName) return fail("Add your name.");
  if (reviewerName.length > 80 || reviewerRole.length > 80) return fail("Keep your name and role short.");

  const { error } = await ctx.supabase.from("platform_reviews").insert({
    business_id: ctx.business.id,
    rating,
    quote,
    reviewer_name: reviewerName,
    reviewer_role: reviewerRole,
    share_publicly: input.sharePublicly,
  });
  if (error?.code === "23505") return fail("You've already left a review. Thank you!");
  if (error) return dbError("submit platform review", error);

  const inboxEmail = process.env.SUPPORT_INBOX_EMAIL;
  if (inboxEmail) {
    const rendered = platformReviewStaffNotifyEmail({
      businessName: ctx.business.name || ctx.business.slug,
      rating,
      quote,
      reviewerName,
      reviewerRole,
      sharePublicly: input.sharePublicly,
    });
    await sendEmail({ to: inboxEmail, ...rendered });
  }

  revalidatePath("/");
  return { ok: true };
}
