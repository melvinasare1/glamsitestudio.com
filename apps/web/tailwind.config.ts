import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
    "./src/templates/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Platform (dashboard + marketing) brand palette — distinct from storefront templates,
        // which each carry their own palette per-seller. Deep indigo/ink base, signal-orange accent
        // for actions that matter (packed, dispatched, paid).
        ink: {
          950: "#0B0E14",
          900: "#12161F",
          800: "#1B2130",
          700: "#2A3244",
        },
        canvas: "#F6F5F2",
        signal: {
          DEFAULT: "#FF5A1F",
          soft: "#FFE4D6",
        },
        wire: "#E4E1D8",
        // Light marketing / admin accent — same hex as dashboard `brand`.
        brand: {
          DEFAULT: "#3B6FF0",
          soft: "#EBF1FE",
        },
        // CTA + secondary — sampled from the navy pill reference.
        navy: "#191A2D",
        // Glam Site Studios marketing site, "The Salon Edit": ivory page, clay
        // surfaces, espresso ink, cherry-lacquer actions, champagne hairlines,
        // one dark "night" section. Templates carry their own palettes.
        ivory: "#FAF6F1",
        clay: { DEFAULT: "#EFE3DA", deep: "#E4D3C6" },
        espresso: { DEFAULT: "#1C1316", soft: "#3B2B30" },
        smoke: "#6E6166",
        lacquer: { DEFAULT: "#8E1F3A", dark: "#721630", soft: "#F5E6E6" },
        champagne: { DEFAULT: "#C9A97F", soft: "#E9DCC8" },
        night: "#221519",
        line: "#E3D5C9",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        editorial: ["var(--font-editorial)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};

export default config;
