import { NextRequest, NextResponse } from "next/server";
import { ownerReviewRequestEmail, sendEmail } from "@glamsite/shared/email";
import { REVIEW_ASK_AFTER_DAYS } from "@glamsite/shared/reviews";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { getDashboardUrl } from "@glamsite/shared/supabase/env";

/** At most this many emails per run; the rest go out on the next day's run. */
const BATCH = 50;

/**
 * Daily (vercel.json "schedules": review-requests). Emails each owner once,
 * REVIEW_ASK_AFTER_DAYS after their site first went live, asking for a review
 * of Glam Site Studios. The same ask shows on their dashboard Overview.
 *
 * Reachable by URL, so it only runs with `Authorization: Bearer $CRON_SECRET`,
 * which Vercel's scheduler sends. Without CRON_SECRET set, it never runs.
 * Safe to run more than once: platform_review_requests records who was asked.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - REVIEW_ASK_AFTER_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: businesses, error: businessError }, { data: asked }, { data: reviewed }] = await Promise.all([
    admin
      .from("businesses")
      .select("id, name, slug, email")
      .eq("status", "live")
      .not("published_at", "is", null)
      .lte("published_at", cutoff)
      .order("published_at"),
    admin.from("platform_review_requests").select("business_id"),
    admin.from("platform_reviews").select("business_id"),
  ]);
  if (businessError) {
    console.error("[review-requests] businesses lookup failed", businessError.message);
    return NextResponse.json({ error: "lookup failed" }, { status: 500 });
  }

  const skip = new Set([...(asked ?? []), ...(reviewed ?? [])].map((row) => row.business_id as string));
  const due = (businesses ?? []).filter((business) => !skip.has(business.id) && String(business.email ?? "").trim()).slice(0, BATCH);

  let sent = 0;
  for (const business of due) {
    // Record first, so a retry or an overlapping run never emails twice.
    const { error: claimError } = await admin.from("platform_review_requests").insert({ business_id: business.id });
    if (claimError) {
      // 23505: another run already asked this owner.
      if (claimError.code !== "23505") console.error("[review-requests] claim failed", business.id, claimError.message);
      continue;
    }
    const rendered = ownerReviewRequestEmail({
      businessName: business.name || business.slug,
      reviewUrl: `${getDashboardUrl()}/#review`,
    });
    if (await sendEmail({ to: business.email, ...rendered })) sent++;
  }

  console.log(`[review-requests] ${due.length} due, ${sent} sent`);
  return NextResponse.json({ due: due.length, sent });
}
