import { imageSources } from "./media";

/**
 * src/srcSet for an owner's logo, resized for the width it is shown at.
 * Uploaded logos can be up to 2000px and are shown at ~160px, so serving the
 * original made phones download 100+ KB for a 40px-tall header mark. The
 * logo's aspect ratio is unknown, so it stays a plain <img> with CSS sizing;
 * only the file is swapped for a resized one (1x and 2x).
 */
export function logoSources(src: string, maxWidth: number): { src: string; srcSet?: string } {
  const { src: resized, srcSet } = imageSources(src, maxWidth);
  return srcSet ? { src: resized, srcSet } : { src: resized };
}
