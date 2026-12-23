/**
 * The mixing: real multiply math, so two overlapping sheets make the third
 * color they would make as acetate, and text on any of them can be checked.
 */

export const INK = "#0f211c";
export const CHALK = "#ffffff";

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** The color seen where two acetate sheets overlap. */
export function mix(a: string, b: string): string {
  const other = channels(b);
  return `#${channels(a)
    .map((value, index) => Math.round((value * other[index]) / 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Ink or white, whichever reads better on `ground`. */
export function textOn(ground: string): string {
  return contrast(INK, ground) >= contrast(CHALK, ground) ? INK : CHALK;
}

/** The button that stands out on `ground`: ink on light colors, white on dark ones. */
export function buttonOn(ground: string): "ink" | "light" {
  return textOn(ground) === INK ? "ink" : "light";
}

/** One sheet on the bench: its color and the text that reads on it. */
export type Pigment = { color: string; text: string };

export function pigment(color: string): Pigment {
  return { color, text: textOn(color) };
}
