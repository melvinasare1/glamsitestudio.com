import { getImageProps } from "next/image";

/**
 * Every photo on a site goes through one of the helpers here or through
 * next/image, never straight from storage: owner uploads are stored up to
 * 2000px wide, and a phone showing one at 375px should download a 750px
 * file, not the original. Hosts not in next.config.js are left as they are.
 */

/** Hosts next.config.js lets the image optimizer fetch from. */
const OPTIMIZABLE = /^(\/(?!\/)|https:\/\/([a-z0-9-]+\.)*supabase\.co\/|https:\/\/images\.unsplash\.com\/)/;

export function isOptimizable(src: string): boolean {
  return OPTIMIZABLE.test(src);
}

/**
 * src/srcSet for a plain <img> (or a <picture> <source>).
 *
 * - `width` alone: a file for a box of that many CSS pixels, at 1x and 2x.
 *   Use it for logos, thumbnails and other fixed-size boxes.
 * - With `sizes`: the full responsive srcSet, so the browser picks by the
 *   width the image is actually shown at on this screen.
 */
export function imageSources(
  src: string,
  width: number,
  sizes?: string,
): { src: string; srcSet?: string; sizes?: string } {
  if (!src || !isOptimizable(src)) return { src };
  const capped = sizes ? capPhoneDensity(sizes) : undefined;
  const { props } = getImageProps({ src, alt: "", width, height: width, sizes: capped });
  return { src: props.src, srcSet: props.srcSet, sizes: capped };
}

/**
 * One resized URL, the smallest the optimizer makes that is at least
 * `pixels` device pixels wide. For images preloaded from script (such as
 * 360° spin frames), where the preload and the <img> must ask for the very
 * same file or the browser downloads it twice.
 */
export function resizedUrl(src: string, pixels: number): string {
  if (!src || !isOptimizable(src)) return src;
  // A sizes value without "vw" makes next list every width it can make.
  const { props } = getImageProps({ src, alt: "", width: 16, height: 16, sizes: "16px" });
  const candidates = (props.srcSet ?? "")
    .split(", ")
    .map((entry) => {
      const [url, descriptor = ""] = entry.trim().split(" ");
      return { url, width: Number.parseInt(descriptor, 10) };
    })
    .filter((candidate) => candidate.url && Number.isFinite(candidate.width))
    .sort((a, b) => a.width - b.width);
  return (candidates.find((candidate) => candidate.width >= pixels) ?? candidates.at(-1))?.url ?? props.src;
}

/**
 * `sizes` with one rule added in front: phones with 3x screens fetch a file
 * for about 2x. In a photo the difference can't be seen, and the 3x file is
 * roughly twice the bytes (a 390px-wide phone would otherwise download a
 * 1440px photo, more than a laptop showing it at 40% width). Only applied
 * when the small-screen size is in vw; fixed pixel sizes are left alone.
 */
export function capPhoneDensity(sizes: string): string {
  const fallback = sizes.split(",").at(-1)?.trim() ?? "";
  if (!/^\d+(\.\d+)?vw$/.test(fallback) || sizes.includes("min-resolution")) return sizes;
  return `(max-width: 767px) and (min-resolution: 2.5dppx) calc(${fallback} * 0.67), ${sizes}`;
}
