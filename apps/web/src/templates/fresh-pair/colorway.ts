/**
 * Color math for Fresh Pair: readable text on whatever colors the owner
 * picks, and the "colorway" of a photo, read from its own pixels.
 */

export const INK = "#17130f";
export const WHITE = "#fbf6ec";

function channel(hex: string, start: number) {
  const c = parseInt(hex.slice(start, start + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  return 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Ink or warm white, whichever reads better on `ground`. */
export function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(WHITE, ground) ? INK : WHITE;
}

const toHex = (rgb: number[]) => `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

/**
 * How much a pixel says about the set. Vivid pixels count for more, because
 * the polish covers less of the frame than hand or backdrop. The orange-brown
 * band that skin, wood and warm shadow all fall in counts for little unless
 * it is properly saturated, and near-black for less, so the swatches show
 * polish rather than hands and shadows.
 */
function interest(r: number, g: number, b: number) {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  const saturation = max ? chroma / max : 0;
  const warm = r > g && g >= b && chroma > 0 && (g - b) / chroma < 0.85;
  const weight = 0.03 + (chroma / 255) ** 1.5 * 3;
  if (warm && saturation > 0.12 && (saturation < 0.78 || max < 110)) return weight * 0.06;
  return max < 48 ? weight * 0.3 : weight;
}

/**
 * Up to `count` colors that stand out in a photo, strongest first. Pixels are
 * sorted into coarse color buckets, and a color too close to one already
 * picked is skipped.
 */
export function pickColors(pixels: Uint8ClampedArray, count = 4): string[] {
  const buckets = new Map<number, { sum: [number, number, number]; pixels: number; weight: number }>();
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const bucket = buckets.get(key) ?? { sum: [0, 0, 0], pixels: 0, weight: 0 };
    bucket.sum = [bucket.sum[0] + r, bucket.sum[1] + g, bucket.sum[2] + b];
    bucket.pixels += 1;
    bucket.weight += interest(r, g, b);
    buckets.set(key, bucket);
  }
  const floor = pixels.length / 4 / 300;
  const ranked = [...buckets.values()]
    .filter((bucket) => bucket.pixels >= floor)
    // Average interest, helped along by size: a big plain backdrop can't outrank the polish.
    .sort((a, b) => b.weight / Math.sqrt(b.pixels) - a.weight / Math.sqrt(a.pixels))
    .map((bucket) => bucket.sum.map((value) => value / bucket.pixels));
  const picked: number[][] = [];
  for (const color of ranked) {
    if (picked.length === count) break;
    if (picked.every((other) => Math.hypot(color[0] - other[0], color[1] - other[1], color[2] - other[2]) > 64)) picked.push(color);
  }
  return picked.map(toHex);
}
