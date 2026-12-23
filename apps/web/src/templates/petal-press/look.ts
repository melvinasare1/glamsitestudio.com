import type { BloomName } from "./blooms";

/** The inks. Paper, ink and leaf are fixed; coral and marigold are the owner's two colours. */
export const PAPER = "#fdf1d8";
export const SHEET = "#fffaf0";
export const INK = "#221c1a";
export const LEAF = "#1b6e43";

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

/** Ink or paper, whichever reads better on `ground`. */
export function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(SHEET, ground) ? INK : SHEET;
}

/** `wanted` if it can be told apart from `ground`, otherwise ink or paper. */
export function printOn(ground: string, wanted: string) {
  return contrast(ground, wanted) >= 1.4 ? wanted : textOn(ground);
}

/** `wanted`, lightened just enough that ink printed over it stays easy to read. */
export function underInk(wanted: string) {
  let shade = wanted;
  for (let amount = 0.9; contrast(INK, shade) < 6 && amount > 0; amount -= 0.1) shade = mix(wanted, SHEET, amount);
  return shade;
}

/** Letters in the longest unbroken word, so a headline is never set wider than its column. */
export function longestWord(text: string) {
  return Math.max(6, ...text.split(/[\s-]+/).map((word) => word.length));
}

/** `amount` (0-1) of colour a in colour b. */
export function mix(a: string, b: string, amount: number) {
  const part = (start: number) =>
    Math.round(parseInt(a.slice(start, start + 2), 16) * amount + parseInt(b.slice(start, start + 2), 16) * (1 - amount))
      .toString(16)
      .padStart(2, "0");
  return `#${part(1)}${part(3)}${part(5)}`;
}

/** One way of inking a block: the ground it sits on and the ink for each layer. */
export type Inking = { ground: string; text: string; bloom: string; key: string; stem: string };

/** The five colourways packets, gallery blocks and maker's blocks take turns with. */
export function inkings(primary: string, accent: string): Inking[] {
  const pink = mix(primary, SHEET, 0.34);
  const make = (ground: string, bloom: string, stem: string): Inking => {
    const petals = printOn(ground, bloom);
    return {
      ground,
      text: textOn(ground),
      bloom: petals,
      key: contrast(INK, petals) >= 2 && ground !== INK ? INK : textOn(petals),
      stem: printOn(ground, stem),
    };
  };
  return [make(accent, primary, LEAF), make(LEAF, pink, accent), make(primary, accent, INK), make(pink, primary, LEAF), make(INK, accent, pink)];
}

export function inkStyle(inking: Inking) {
  return {
    "--ground": inking.ground,
    "--cut": inking.ground,
    "--bloom": inking.bloom,
    "--key": inking.key,
    "--stem": inking.stem,
    color: inking.text,
  } as React.CSSProperties;
}

/** The order flowers are used in, so neighbours never match. */
export const PLANTING: BloomName[] = ["poppy", "anemone", "daisy", "tulip", "marigold"];
