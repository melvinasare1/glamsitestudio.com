# Self-hosted fonts (dashboard)

The dashboard loads its fonts with `next/font/local`, like the web app (see
`apps/web/src/fonts/README.md`): `next/font/google` (Next 14.2) fails Vercel
builds with "Cannot read properties of null (reading '1')" whenever Google
Fonts sends font addresses without a file extension.

All files are SIL Open Font License 1.1, the Latin subset as Google Fonts
serves it.

| File | Family |
| --- | --- |
| `space-grotesk-latin-500-700` | Space Grotesk v22 (display) |
| `inter-latin-400-600` | Inter v20 (body; same file as the web app's) |
| `jetbrains-mono-latin-400-500` | JetBrains Mono v24 (mono) |
