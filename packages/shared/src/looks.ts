/**
 * "Create look" (Hair Studio): pure rules shared by the dashboard and tests.
 * The server side lives in apps/dashboard/src/lib/looks.ts.
 * See docs/hair-studio-looks.md.
 */

export type LookJobStatus = "working" | "ready" | "approved" | "rejected" | "failed";
export type LookJobKind = "look" | "spin";

/** Where a 360° spin job stands, as the dashboard sees it. */
export type SpinState =
  | { state: "working" }
  | { state: "video"; videoUrl: string }
  | { state: "ready"; frames: string[] }
  | { state: "failed"; error: string };
/** A product's latest spin that hasn't been approved or discarded yet. */
export type OpenSpin = { jobId: string } & SpinState;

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

/**
 * Video model on the Vercel AI Gateway for 360° spins: image in, a camera
 * circling the model out. Override with SPIN_VIDEO_MODEL to try another.
 */
export const DEFAULT_SPIN_VIDEO_MODEL = "google/veo-3.1-fast-generate-001";
/** Seconds of video asked for: long enough for one slow, even orbit. */
export const SPIN_VIDEO_SECONDS = 8;
/** Frames cut from the orbit video, 10° apart; matches an uploaded turntable video. */
export const SPIN_FRAME_COUNT = 36;

/**
 * The instruction sent with the look picture. The camera does the moving, not
 * the model, so the wig stays the same from every side, and the background
 * stays plain so each frame cuts out cleanly.
 */
export function spinPrompt(productName: string): string {
  const name = productName.trim().slice(0, 80) || "the wig";
  return [
    `Smooth 360-degree orbit: the camera circles once all the way around the woman in the image at a constant speed, ending where it started, so we see the front, side, back and other side of her wig ("${name}").`,
    "She stands still in the same pose the whole time, arms by her sides; only the camera moves.",
    "Keep the wig exactly as shown: same colour, length, texture and parting from every angle. Same framing and distance throughout, head to mid-thigh, centred.",
    "Plain light grey seamless studio background, soft even lighting, no cuts, no zoom, no text, no music.",
  ].join(" ");
}

/**
 * True when every frame URL is a public file in the business's own folder of
 * the site-media bucket, so an owner can't point a spin at someone else's
 * files or another site.
 */
export function framesBelongToBusiness(frames: readonly string[], supabaseUrl: string, businessId: string): boolean {
  const prefix = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/site-media/${businessId}/`;
  return (
    frames.length > 0 &&
    frames.length <= SPIN_FRAME_COUNT * 2 &&
    frames.every((url) => url.startsWith(prefix) && !url.slice(prefix.length).includes("..") && url.length <= 2000)
  );
}
