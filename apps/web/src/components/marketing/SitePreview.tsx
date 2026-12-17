import Image from "next/image";

/**
 * Screenshots of the templates with their demo content, for the home page.
 *
 * These used to be the live templates scaled down, but that put every demo
 * salon's own <h1> and phone number into the home page's HTML. A still image
 * keeps the page to one heading and none of the demo contact details, and the
 * live demo is one click away (/demo/<template>).
 *
 * To refresh after a template changes: screenshot /demo/<template> (demo bar
 * removed) at the viewport size below and save it as WebP in
 * public/marketing/templates/.
 */
const SCREENSHOTS = {
  "atelier-desktop": { src: "/marketing/templates/atelier.webp", width: 1280, height: 760 },
  "atelier-mobile": { src: "/marketing/templates/atelier-mobile.webp", width: 390, height: 780 },
  "exhibit-desktop": { src: "/marketing/templates/exhibit.webp", width: 1280, height: 760 },
  "lido-desktop": { src: "/marketing/templates/lido.webp", width: 1280, height: 760 },
  "lido-tall": { src: "/marketing/templates/lido-tall.webp", width: 1280, height: 820 },
} as const;

export type SitePreviewShot = keyof typeof SCREENSHOTS;

export function SitePreview({ shot, sizes = "(min-width: 768px) 33vw, 100vw" }: { shot: SitePreviewShot; sizes?: string }) {
  const { src, width, height } = SCREENSHOTS[shot];
  return (
    <div className="relative w-full overflow-hidden bg-white" style={{ aspectRatio: `${width} / ${height}` }}>
      <Image src={src} alt="" aria-hidden fill sizes={sizes} className="object-cover object-top" />
    </div>
  );
}
