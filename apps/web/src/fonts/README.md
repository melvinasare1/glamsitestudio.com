# Self-hosted fonts

Every font on the public site ships with it and loads through
`next/font/local`. None are fetched from Google Fonts at build time.

On Vercel, `next/font/google` (Next 14.2) kept failing builds with
"Cannot read properties of null (reading '1')". Google Fonts sends Vercel's
build machines font addresses without a file extension, which Next can't
parse. A different family failed on each run: Montserrat, then Instrument
Serif, then Manrope (Dec 2026). Bundling one font at a time didn't fix it.

All files are SIL Open Font License 1.1. Each is the Latin subset exactly as
Google Fonts serves it (fonts.gstatic.com). Most are variable fonts covering
the weight range in the file name.

| File | Family | Used by |
| --- | --- | --- |
| `manrope-latin-400-800` | Manrope v23 | Marketing pages |
| `instrument-serif-latin-400` (+ `-italic`) | Instrument Serif v5 | Marketing pages, Hair Studio, Heavenly Massage |
| `inter-latin-400-600` | Inter v20 | Hair Studio, Salon |
| `montserrat-latin-400-600` | Montserrat v31 | Luxe |
| `playfair-display-latin-400-600` (+ `-italic`) | Playfair Display v40 | Luxe |
| `gloock-latin-400` | Gloock v8 | Atelier |
| `archivo-latin-100-900` | Archivo v25 (width axis 62–125%) | Atelier |
| `familjen-grotesk-latin-400-700` | Familjen Grotesk v11 | Exhibit |
| `fragment-mono-latin-400` | Fragment Mono v6 | Exhibit |
| `young-serif-latin-400` | Young Serif v2 | Lido |
| `shrikhand-latin-400` | Shrikhand v17 | Lido |
| `figtree-latin-300-900` | Figtree v9 | Lido, Heavenly Massage |
| `big-shoulders-display-latin-500-900` | Big Shoulders Display v24 | Curl Assembly |
| `newsreader-latin-400-700` (+ `-400-600-italic`) | Newsreader v26 (optical size axis) | Curl Assembly |
| `bowlby-one-latin-400` | Bowlby One v25 | Sundown Club |
| `yellowtail-latin-400` | Yellowtail v25 | Sundown Club |
| `outfit-latin-300-800` | Outfit v15 | Sundown Club |
| `syne-latin-500-800` | Syne v24 | Color Study |
| `instrument-sans-latin-400-700` | Instrument Sans v4 (width axis 75–100%) | Color Study |
| `anybody-latin-300-900` | Anybody v13 (width axis 50–150%) | Side B |
| `hanken-grotesk-latin-300-800` | Hanken Grotesk v12 | Side B, Take One |
| `anybody-latin-300-800` | Anybody (width axis 50–150%) | Take One |
| `averia-serif-libre-latin-700` | Averia Serif Libre, bold (Fontsource 5.3.1 build) | Soft Kiln |
| `albert-sans-latin-100-900` | Albert Sans (Fontsource 5.3.1 build) | Soft Kiln |
| `unbounded-latin-400-900` | Unbounded v12 | Fresh Pair |
| `onest-latin-400-800` | Onest v11 | Fresh Pair |
| `londrina-solid-latin-900` | Londrina Solid v19 | Petal Press |
| `schibsted-grotesk-latin-400-800` | Schibsted Grotesk v7 | Petal Press |
| `overpass-latin-300-900` | Overpass v19 | Platform Eight |
| `bricolage-grotesque-latin-500-800` | Bricolage Grotesque v9 | Salon |
| `fraunces-latin-500-600` (+ `-italic`) | Fraunces v38 | Salon |

To add a font, download the Latin `woff2` from the Google Fonts CSS
(`fonts.googleapis.com/css2?family=...`, using a browser user agent) and load
it with `localFont` in the template's `fonts.ts`.
