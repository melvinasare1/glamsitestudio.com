/** Colour maths and the line palette: every service category gets its own line. */

export const INK = "#15181d";
export const ENAMEL = "#ffffff";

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

/** Ink or white, whichever reads better on `ground`. */
export function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(ENAMEL, ground) ? INK : ENAMEL;
}

function hue(hex: string): number | null {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const spread = max - Math.min(r, g, b);
  if (spread < 0.12) return null;
  const raw = max === r ? (g - b) / spread : max === g ? 2 + (b - r) / spread : 4 + (r - g) / spread;
  return (raw * 60 + 360) % 360;
}

/** Fixed line colours, all at least 4.5:1 with white. */
const PALETTE = ["#1b59d4", "#0a7a4c", "#7b3cc6", "#b84a06", "#b8236f", "#0b6f80", "#5b6470"];

/**
 * One colour per category. The first is the owner's main colour; the rest
 * come from the fixed set, skipping any too close to it. Repeats only when a
 * studio has more categories than there are colours.
 */
export function lineColors(count: number, main: string): string[] {
  const first = contrast(main, ENAMEL) < 1.6 ? INK : main;
  const mainHue = hue(first);
  const rest = PALETTE.filter((color) => {
    const other = hue(color);
    if (mainHue == null || other == null) return true;
    const gap = Math.abs(mainHue - other);
    return Math.min(gap, 360 - gap) > 20;
  });
  const all = [first, ...rest];
  return Array.from({ length: count }, (_, index) => all[index % all.length]);
}
