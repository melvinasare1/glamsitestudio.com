import { getImageProps } from "next/image";

/** Hosts next.config.js lets the image optimizer fetch from. */
const OPTIMIZABLE = /^(\/(?!\/)|https:\/\/([a-z0-9-]+\.)*supabase\.co\/|https:\/\/[a-z0-9-]+\.googleusercontent\.com\/)/;

/**
 * src/srcSet for a preview of an uploaded photo, sized for the box it sits
 * in (1x and 2x). Uploads are stored up to 2000px; a 48px thumbnail in a
 * list should not download the stored file. Other hosts are left as they are.
 */
export function previewSources(src: string, width: number): { src: string; srcSet?: string } {
  if (!src || !OPTIMIZABLE.test(src)) return { src };
  const { props } = getImageProps({ src, alt: "", width, height: width });
  return props.srcSet ? { src: props.src, srcSet: props.srcSet } : { src: props.src };
}
