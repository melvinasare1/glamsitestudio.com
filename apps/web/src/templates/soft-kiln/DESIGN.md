---
name: Soft Kiln
description: Glam Site Studios' one-page nail studio template, a nail studio imagined as a working ceramics workshop.
colors:
  glaze: "#1f3aa3 (owner main color, cobalt by default)"
  second: "#a9d6cb (owner accent color, pale celadon by default)"
  on-glaze: "ink or slip, whichever contrasts more (same for second and foot)"
  deep: "the glaze's own hue, darker and richer, where it pools"
  clay: "#e4e0dc (speckled stoneware)"
  terracotta: "#d39c84"
  foot: "#d39c84 (owner footer color)"
  ink: "#241a1b"
  slip: "#f8f5f1"
typography:
  display: "Averia Serif Libre 700: h1, h2, category and service names, prices, quotes, marks"
  body: "Albert Sans: everything else"
  h1: "clamp(3rem, 1.9rem + 4.9vw, 6.25rem), line-height 0.95"
  h2: "clamp(2.375rem, 1.7rem + 2.7vw, 4.25rem), line-height 1"
---

# Soft Kiln

Scope: this file describes the Soft Kiln template only
(`src/templates/soft-kiln/`).

**North star:** a nail studio imagined as a working ceramics workshop, where
each finish has the character of a hand-glazed object.

**Brand story:** a good glaze can't save a badly made pot, so the studio
starts with shape. Then comes the finish: glossy or matte, one flat color or
something painted by hand with a very small brush.

## What makes it Soft Kiln

1. **The pour.** Glaze is wet, glossy and saturated; clay is matte and quiet.
   Glaze appears in three places only: over the hero photo, behind the reviews
   and at the final booking call. Everything people have to read closely
   (prices, hours, questions, the form) sits on clay.
2. **Any brand color looks fired.** The edges are not colored images. Each pour
   is the owner's flat color cut by a mask, a deeper mix of the same hue where
   it pools, and a neutral layer of shadow and window reflection.
3. **Ware shelves.** Photos of different sizes stand on one thick board, with
   captions under it.
4. **Maker's marks.** Team members without a portrait get their initials
   pressed into the clay with their own stamp shape. The page ends on an
   unglazed foot with the studio's mark, as a pot does.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | glaze | Sticky bar, the same pour as the hero; phones open a clay sheet |
| Hero (`hero`) | glaze over photo | Desktop: poured from the top left. Phones: settles over the top of the photo |
| Services (`services`) | stoneware | Category name (and a photo on desktop) stays beside its services; no tabs |
| Work (`gallery`) | stoneware | Up to 12 pieces, four to a shelf, two on phones |
| Story (`about`) | terracotta | Story, photo, up to four facts |
| Team (`team`) | stoneware | Marks or portraits, role, bio, up to three services |
| Reviews (`reviews`) | second glaze | First quote large |
| Questions (`faqs`) | stoneware | Native `<details>` |
| Visit (`visit` + `contact`) | stoneware | Address, hours (today dabbed in second glaze), map, message form |
| Close (`booking`) | glaze | One line, one button |
| Footer | bare foot | Studio mark and the practical details |

Sections the owner hides, or with nothing to show, are left out with their nav
link.

## Owner colors and fonts

- **Main** is the first glaze, **accent** the second, **footer color** the
  foot. Stoneware, terracotta and ink are fixed: they are the workshop's clay.
- Text on any owner color is ink or slip by contrast, never hard-coded.
- **Font style:** "elegant" (the platform default) keeps Averia; "modern" sets
  headings in Albert Sans; "soft" uses the shared rounded stack.

## Texture files

`public/templates/soft-kiln/*.webp` are drawn by
`scripts/soft-kiln-textures.py`; edit the script and run it again rather than
painting on the files. `dip-*` is the desktop hero (stretched to the hero's
box), `run-*` is the level line under a section (tiles sideways), `speckle` is
the stoneware.

## Interaction

- The desktop pour settles once, over 1.5 seconds. The words don't wait for it.
- Buttons on clay are painted nails: the reflection slides on hover. Bare
  buttons on glaze take a dip of the second color.
- A service row opens our booking page on that service when the site uses it.
  With an outside booking link, rows are plain text and the Book buttons lead.
- With reduced motion, all of it is off.

## Responsive

- Phones: glaze block, then photo; sticky category names; shelves of two in
  alternating widths; marks beside the text; hours before the form.
- `md`: shelves of four. `lg`: the diagonal pour, two-column menu.

## Do

- Keep glaze runs broad and rounded.
- Keep every glaze layer `aria-hidden` and free of pointer events.
- Use close photos where the finish can be seen, glossy and matte, on varied
  skin tones.

## Don't

- Don't add thin or pointed drips. They read as paint, and in red, as blood.
- Don't put glaze behind prices or forms, or add a fourth pour.
- Don't caption photos with titles, numbers or wall labels.
- Don't add template-only content fields.

## Differences from the nearest templates

- **Sundown Club** (the other nail template): flat signage colors, boards with
  hard shadows, postcards and pool tiles. Soft Kiln has no outlines or cards,
  an unboxed menu, a rendered material instead of flat bands, and a melted
  serif instead of sign lettering.
- **Color Study** (material and color): translucent flat sheets that mix where
  they overlap. Soft Kiln's color is opaque, thick and lit, and used three
  times rather than on every category.
- **Exhibit** (also blue): hung works with wall labels on white. Soft Kiln's
  photos stand on shelves at mixed sizes, on speckled clay.
