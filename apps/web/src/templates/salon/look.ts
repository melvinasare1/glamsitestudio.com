/**
 * Salon's three colours: ink, terracotta and warm ivory. The owner's main
 * colour takes the ink's place and their accent the terracotta's; ivory is
 * fixed. Everything else on the page is one of these three at an opacity.
 */
export const INK = "#17140f";
export const IVORY = "#faf6ef";
export const TERRACOTTA = "#c1502e";
const WHITE = "#ffffff";

function luminance(hex: string): number {
  const channel = (start: number) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** Text for a coloured ground: ivory if it reads, otherwise whichever of white and ink reads better. */
export function textOn(ground: string): string {
  if (contrast(ground, IVORY) >= 4.5) return IVORY;
  return contrast(ground, WHITE) >= contrast(ground, INK) ? WHITE : INK;
}

/**
 * Where each colour lands, whatever the owner picks:
 * - `ink` is text and walls on ivory, so a pale main colour falls back to the default ink.
 * - `band` is the dark rooms; it can be any colour, because its text adapts.
 * - `door` is every booking action. An accent too close to the ivory to be
 *   seen gives way to the main colour, then to ink.
 * - The two doorways are what shows behind the open door: dark at the front of
 *   the house and light at the close, unless the door would disappear into it.
 */
export function palette(primary: string, accent: string) {
  const ink = contrast(primary, IVORY) >= 7 ? primary : INK;
  const door = [accent, primary].find((color) => contrast(color, IVORY) >= 1.25) ?? INK;
  return {
    ink,
    band: primary,
    onBand: textOn(primary),
    door,
    onDoor: textOn(door),
    frontDoorway: contrast(door, ink) >= 1.8 ? ink : IVORY,
    closeDoorway: contrast(door, IVORY) >= 1.8 ? IVORY : ink,
  };
}

/** Longest word, for capping a headline so one long word never overflows its room. */
export function longestWord(text: string): number {
  return Math.max(6, ...text.split(/\s+/).map((word) => word.length));
}
