/**
 * The Evening Hour palette. The page starts on the owner's accent colour
 * (warm limewashed stone by default) and darkens section by section through
 * clay and oiled oak to lamplit umber. The owner's main colour is the candle:
 * the one saturated colour, used for the flame on the Book buttons, the
 * "open now" mark, focus rings and the buttons on the evening grounds.
 */

export const INK = "#2a1d16";
export const CREAM = "#f4eadd";
/** Clay the daytime grounds are warmed toward. */
const CLAY = "#b6987a";
export const OAK = "#4a3427";
export const UMBER = "#2b1e17";
export const NIGHT = "#1a120e";
export const STONE = "#ebe2d5";
export const CANDLE = "#e3a55a";

const HEX = /^#[0-9a-f]{6}$/i;

export function isHex(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value);
}

function rgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

/** `amount` (0–1) of `b` mixed into `a`. */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x
    .map((c, i) => Math.round(c + (y[i] - c) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
}

function luminance(hex: string) {
  return rgb(hex)
    .map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    })
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Ink or cream, whichever reads better on `ground`. */
export function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(CREAM, ground) ? INK : CREAM;
}

/** The day-to-evening grounds, lightest first. `day` is the owner's accent. */
export function grounds(day: string) {
  return {
    day,
    linen: mix(day, CLAY, 0.16),
    sand: mix(day, CLAY, 0.32),
    clay: mix(day, CLAY, 0.52),
    oak: OAK,
    umber: UMBER,
    night: NIGHT,
  };
}
