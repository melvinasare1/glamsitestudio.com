import { getImageProps } from "next/image";

/** Hosts next.config.js lets the image optimizer fetch from. */
const OPTIMIZABLE = /^(\/(?!\/)|https:\/\/([a-z0-9-]+\.)*supabase\.co\/|https:\/\/images\.unsplash\.com\/)/;

/**
 * src/srcSet for an owner's logo, resized for the width it is shown at.
 * Uploaded logos can be up to 2000px and are shown at ~160px, so serving the
 * original made phones download 100+ KB for a 40px-tall header mark. The
 * logo's aspect ratio is unknown, so it stays a plain <img> with CSS sizing;
 * only the file is swapped for a resized one (1x and 2x).
 */
export function logoSources(src: string, maxWidth: number): { src: string; srcSet?: string } {
  if (!OPTIMIZABLE.test(src)) return { src };
  const { props } = getImageProps({ src, alt: "", width: maxWidth, height: maxWidth });
  return { src: props.src, srcSet: props.srcSet };
}
