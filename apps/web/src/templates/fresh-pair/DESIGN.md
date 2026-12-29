---
name: Fresh Pair
description: Glam Site Studios' one-page nail studio template, a custom sneaker design studio translated into a nail salon.
colors:
  vamp: "#ff5a1f (owner main color, in colorway 1)"
  heel: "#007a4d (owner accent color, in colorway 1)"
  collar: "#bfe3ea (fixed ice blue, in colorway 1)"
  white: "#fbf6ec (page ground)"
  midsole: "#fffdf8"
  ink: "#17130f"
  gum: "#c98b4b (outsole only)"
  on-any-panel: "ink or white, whichever contrasts more"
  footer: "#17130f (owner footer color)"
typography:
  mold: "Unbounded 700, -0.035em; h1, h2, group names, prices, names"
  h1: "clamp(2.375rem, 1.3rem + 4.4vw, 3.25rem); clamp(2.75rem, 0.6rem + 3.7vw, 4.5rem) from lg; capped by the longest word"
  h2: "clamp(1.875rem, 1.3rem + 2.6vw, 3.5rem)"
  body: "Onest 400-800, 1.0625-1.3125rem"
---

# Fresh Pair

Scope: this file describes the Fresh Pair template only
(`src/templates/fresh-pair/`).

**North star:** a custom sneaker design studio translated into a nail salon,
where each set feels like its own colorway.

**Brand story:** Fresh Pair treats a set of nails the way a customizer treats
a pair: start from what fits, choose the materials, pull the colors together,
then finish every edge by hand.

## What makes it Fresh Pair

1. **The page is assembled.** Curved panels are cut, laid over the photo and
   stitched down (`Panel` in `parts.tsx`). The opening stands on a midsole and
   a gum, herringbone outsole; the outsole returns under the close. No shoe is
   ever drawn, and no sneaker brand's marks or shapes are used.
2. **Four colorways.** Three panel colors run the whole page: vamp, heel and
   collar. The owner's two colors, ice blue and ink fill them in four
   combinations, and the swatches in the opening switch between them. They
   are native radio buttons; the switch is CSS (`.root:has([data-way]:checked)`).
3. **Every photo has its own colorway.** `pickColors` reads a 48 px copy of
   each gallery photo in the browser and finds up to four colors, favoring
   polish over skin and shadow. The strongest colors the panel behind the
   photo. If a photo can't be read, the collar color stays.
4. **The size label.** The price list sits beside a label cut like the one on
   a shoe's tongue. Picking a service writes up its price, time, category and
   who does it, and its Book button opens booking with that service chosen.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | white | Name, links with an eyelet that fills for the current section, and Book as a stitched pull tab that hangs below the bar. Phones: a list with one lace running through the eyelets |
| Opening (`hero`) | vamp over photo | Copy on the vamp; heel and collar lap the photo's corners; hours and street on the midsole |
| Work (`gallery`) | white | Six sets in uneven sizes, the rest behind a button. Phones: one large, two small |
| Services (`services`) | ink | Every category, time and price visible; label beside it on desktop, a strip along the bottom on phones once something is picked |
| Studio (`about`) | heel | Photo with the panel cut into it; facts as a ruled label grid |
| Team (`team`) | white | Heel-counter shape with a photo, or initials |
| Reviews (`reviews`) | collar | Up to three across, divided by stitched seams |
| Questions (`faqs`) | white | Native `<details>`, eyelet fills when open |
| Visit (`visit` + `contact`) | white | Week as a size run with today filled, address, map, message form on the collar |
| Close (`booking`) | vamp | Headline and Book, other two panels lapped over the corner |
| Footer | footer color | Outsole, large name, links, policies |

Sections switched off or with nothing in them are not rendered, and neither
are their links.

## Rules

- Text on a panel always comes from its `--on-*` pair. Never hard-code it.
- Stitches follow the edge of a real panel, or divide rows. They are never
  loose decoration on text or photos.
- Gum is for the outsole only.
- One service per booking: the label never adds services up, because booking
  takes one at a time.
- Services Glam Site can't book online ("not bookable") say "Ask about this"
  and go to the contact section.
- **Brand font:** "elegant" keeps Unbounded, "modern" sets headings in Onest
  800, "soft" in the shared rounded face.
- The demo's team portraits are sample photos and say so; a real site shows only the owner's own photos, or initials.
- Don't add blobs, gradients, a shoe illustration or a product grid.

## Motion

Color changes fade in 380 ms, buttons swap their cut corner, the pull tab
drops a little on hover. Nothing animates on scroll. All of it is off under
`prefers-reduced-motion`.

## Responsive

Below 1024 px the opening is rebuilt, not shrunk: copy on the vamp, whose hem
curves over the top of the photo, with the heel in the lower corner. The size
run turns into rows. Checked at 320, 390, 768, 1024, 1440 and 1920 px.

## Differences from the nearest templates

- **Sundown Club** (the other nail template): straight resort bands, tiles,
  menu boards and postcards. Fresh Pair is built from overlapping curved
  panels, with one list and a live label instead of boards.
- **Color Study** (also about color): translucent pigment sheets that mix, one
  per service category. Fresh Pair's panels are opaque and stitched, its
  colors come from the photos, and visitors can change the page's own.
- **Take One** (contact sheet, sticky category bar) and **Side B** (dial,
  bottom deck): none of those devices are used here.
