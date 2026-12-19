/**
 * "Create look" (Hair Studio): pure rules shared by the dashboard and tests.
 * The server side lives in apps/dashboard/src/lib/looks.ts.
 * See docs/hair-studio-looks.md.
 */

export type LookJobStatus = "working" | "ready" | "approved" | "rejected" | "failed";

/**
 * Image model on the Vercel AI Gateway. It must accept a reference image
 * (the owner's wig photo). Override with LOOK_IMAGE_MODEL without a deploy
 * of new code if a better or cheaper model comes along.
 */
export const DEFAULT_LOOK_IMAGE_MODEL = "google/gemini-3-pro-image";

/** fal.ai background removal used on every look (owner's choice, Dec 2026). */
export const LOOK_BACKGROUND_REMOVAL_URL = "https://fal.run/fal-ai/birefnet/v2";

/** True when a product can be turned into a look: it needs a photo to start from. */
export function canCreateLook(product: { thumbnailUrl: string }): boolean {
  return /^https:\/\//.test(product.thumbnailUrl.trim());
}

/**
 * The instruction sent with the wig photo. Kept plain so the model copies the
 * wig rather than inventing one, with a flat background so the cut-out is clean,
 * and framed like the demo looks (head to mid-thigh, centred, facing forward).
 */
export function lookPrompt(productName: string): string {
  const name = productName.trim().slice(0, 80) || "this wig";
  return [
    `Photograph a Black woman wearing exactly the wig in the reference image ("${name}").`,
    "Keep the wig's colour, length, texture, parting and hairline exactly as shown; do not restyle it.",
    "Studio fashion photo, she stands facing the camera, relaxed pose, arms by her sides, framed from the top of the head to mid-thigh with space above the hair.",
    "Plain black fitted top. Plain light grey seamless studio background, soft even lighting, no props, no text, no watermark.",
    "Portrait orientation, 3:4.",
  ].join(" ");
}
