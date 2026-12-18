import Image from "next/image";

/**
 * Screenshots of the template demos, made by scripts/capture-template-previews.mjs.
 * Each is the top of /demo/{template} at the size named in the key.
 */
const SHOTS = {
  "atelier-desktop": { src: "/marketing/templates/atelier-desktop.webp", width: 1280, height: 820 },
  "exhibit-desktop": { src: "/marketing/templates/exhibit-desktop.webp", width: 1280, height: 820 },
  "lido-desktop": { src: "/marketing/templates/lido-desktop.webp", width: 1280, height: 820 },
  "atelier-phone": { src: "/marketing/templates/atelier-phone.webp", width: 390, height: 780 },
} as const;

type ShotKey = keyof typeof SHOTS;

/**
 * A template's demo, as it looks in a browser of the given size, shown in a
 * device frame. Decorative.
 *
 * This used to render the real template live, which put every template's
 * fonts, scripts and photos on the marketing homepage. A screenshot looks
 * the same in the frame at a small fraction of the weight; re-run the capture
 * script when a featured template's hero changes.
 */
export function SitePreview({
  templateId,
  viewportWidth = 1280,
  viewportHeight = 800,
  sizes,
}: {
  templateId: string;
  viewportWidth?: number;
  viewportHeight?: number;
  /** How wide the frame shows on the page, so phones download a small file. */
  sizes: string;
}) {
  const shot = SHOTS[`${templateId}-${viewportWidth < 600 ? "phone" : "desktop"}` as ShotKey];
  return (
    <div className="relative w-full overflow-hidden bg-white" style={{ aspectRatio: `${viewportWidth} / ${viewportHeight}` }}>
      {shot ? <Image src={shot.src} alt="" aria-hidden fill sizes={sizes} className="object-cover object-top" /> : null}
    </div>
  );
}
