/**
 * Reviews of Glam Site Studios from salon owners (table `platform_reviews`).
 *
 * Real reviews only. An owner is asked in their dashboard, and once by
 * email, after their site has been live for REVIEW_ASK_AFTER_DAYS. Staff
 * approve each review in the admin, and the marketing home page shows the
 * approved ones the owner agreed to share once there are at least
 * MIN_REVIEWS_TO_SHOW of them. Below that, the section is not rendered at all.
 */
import type { PlatformReview } from "./types";

export const REVIEW_ASK_AFTER_DAYS = 14;
export const MIN_REVIEWS_TO_SHOW = 3;
export const REVIEW_QUOTE_MAX = 600;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whether a live site has been published long enough to ask its owner for a review. */
export function readyToAskForReview(publishedAt: string | null, now: Date = new Date()): boolean {
  if (!publishedAt) return false;
  const published = Date.parse(publishedAt);
  if (Number.isNaN(published)) return false;
  return now.getTime() - published >= REVIEW_ASK_AFTER_DAYS * DAY_MS;
}

/** The reviews the home page may show: approved and shared. Empty until there are enough to show. */
export function publicReviews(reviews: PlatformReview[]): PlatformReview[] {
  const shown = reviews.filter((review) => review.status === "approved" && review.sharePublicly);
  return shown.length >= MIN_REVIEWS_TO_SHOW ? shown : [];
}

/** The average star rating, to one decimal place (e.g. 4.8). */
export function averageRating(reviews: PlatformReview[]): number {
  if (!reviews.length) return 0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}
