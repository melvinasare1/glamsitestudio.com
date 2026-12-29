/**
 * Luxe has three interface colours: the owner's main and accent colours and
 * one fixed cream. Everything else (body text, muted text, hairlines) is one
 * of those three, mixed with its ground. These helpers keep text readable
 * whatever the owner picks.
 */

export const ESPRESSO = "#2a1e16";
export const CHAMPAGNE = "#d4af7c";
export const CREAM = "#f8f5ee";

function luminance(hex: string) {
  const channel = (start: number) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const better = (ground: string, a: string, b: string) => (contrast(a, ground) >= contrast(b, ground) ? a : b);

/**
 * Espresso or cream, whichever reads better on `ground`. A few mid-tones an
 * owner could pick leave both under WCAG AA; those get black or white.
 */
export function textOn(ground: string) {
  const text = better(ground, ESPRESSO, CREAM);
  return contrast(text, ground) >= 4.5 ? text : better(ground, "#000000", "#ffffff");
}

export function luxePalette(main: string, accent: string): Record<string, string> {
  const onMain = textOn(main);
  // A button in the accent colour must stand apart from the main-colour ground it sits on.
  const button = contrast(accent, main) >= 1.8 ? accent : onMain;
  // Text is laid over the hero photo, so its shade is always a dark one.
  const shade = contrast(main, CREAM) >= 9 ? main : ESPRESSO;
  // The line and the button over the photo.
  const onPhoto = contrast(accent, shade) >= 1.8 ? accent : CREAM;
  return {
    "--lx-main": main,
    "--lx-on-main": onMain,
    "--lx-accent": accent,
    "--lx-on-accent": textOn(accent),
    "--lx-cream": CREAM,
    // Body text on cream: the main colour when it is dark enough to read.
    "--lx-ink": contrast(main, CREAM) >= 7 ? main : ESPRESSO,
    "--lx-button": button,
    "--lx-on-button": textOn(button),
    // The line itself, on the main colour and over the photo.
    "--lx-line": button,
    "--lx-shade": shade,
    "--lx-photo-line": onPhoto,
    "--lx-on-photo-line": textOn(onPhoto),
  };
}
