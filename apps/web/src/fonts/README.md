# Self-hosted fonts

Fonts that Vercel's build machines can't reliably download from Google Fonts
at build time, so they ship with the site instead of going through
`next/font/google`.

- `montserrat-latin-400-600.woff2`: Montserrat (SIL Open Font License 1.1),
  the Latin subset of the variable font covering weights 400–600, exactly as
  Google Fonts serves it (fonts.gstatic.com, montserrat v31). Used by the Luxe
  and Heavenly Massage templates. On Vercel, `next/font/google` crashed on it
  with "Cannot read properties of null (reading '1')" (Dec 2026).
