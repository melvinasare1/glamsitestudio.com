---
name: Color Study
description: Glam Site Studios' one-page template for hair salons that specialize in custom color, blonding and corrective color.
colors:
  bench: "#f8faf8 (page ground)"
  ink: "#0f211c"
  accent: "#c8b6fa (owner accent color, lilac by default)"
  main: "#0b6a57 (owner main color, viridian by default)"
  lime: "#dcec52"
  pink: "#ff7fa8"
  on-any-pigment: "ink or white, whichever contrasts more"
  footer: "#0f211c (owner footer color)"
typography:
  display: "Syne 750, -0.03em, line-height 1.02"
  h1: "clamp(2.5rem, 1.7rem + 3.4vw, 3.75rem); min(5.4vw, 5rem) from lg; one step smaller over 44 characters"
  h2: "clamp(2.125rem, 1.4rem + 3.1vw, 4.25rem)"
  body: "Instrument Sans 400–700, 1.0625–1.5rem; prices and times use tabular figures"
---

# Color Study

Scope: this file describes the Color Study template only
(`src/templates/color-study/`).

**North star:** a colorist's working mixing bench turned into a vivid, tactile
visual world.

**Brand story:** Color Study is a small Minneapolis salon where color is
planned before it is painted. The page shows its working: sheets of pigment,
strokes of a tint brush, tags off a swatch ring, and what happens where two
colors meet.

## What makes it Color Study

1. **Overlaps are real mixes.** Flat sheets are laid over each other and over
   photos with `mix-blend-mode: multiply`, so every overlap is the third color
   those two would make. It works for whatever colors the owner picks.
   `pigment.ts` does the same math for the footer's strip.
2. **Four cutouts do all the drawing.** The snipped sheet (one corner cut off),
   the brush stroke (stepped bristles where it lifts off), the tint bowl (a
   thick ring, hero only) and the punched swatch-ring tag (services and team).
3. **The consultation menu.** Each service category is a full-width sheet of
   its own color, laid slightly off the one before; the mixed strip between
   them marks where one ends. A rail of category names stays under the header
   and inks in the one being read.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | bench | Name, links with a brush stroke on hover, Book. Phones: a full-screen stack of overlapping color sheets |
| Hero (`hero`) | accent sheet over the photo | Words on the sheet, never on an overlap; bowl and lime stroke cross the photo |
| Work (`gallery`) | bench | Seven photos in seven different cuts, a strip of colored film on each; the rest behind "See more photos" |
| Services (`services`) | one pigment per category | Name, price ("From" or "Price on consultation" from the data), description, duration, Book |
| About (`about`) | main | Photo hangs over the top edge; facts read off a ticked measuring scale |
| Team (`team`) | bench | One person per line; portrait in a tag, or initials beside their own two-pigment mix |
| Questions (`faqs`) | lime | Native `<details>` |
| Reviews (`reviews`) | bench | Up to six, each on its own stroke, stepped across the page |
| Visit (`visit` + `contact`) | bench | Address, contact, hours with today painted lime, map with the message form lapping it on an accent sheet |
| Close (`booking`) | bench | One wide main-color stroke crossed by pink and lime |
| Footer | footer color | Strip of all four pigments and their mixes |

Sections the owner hides, or with nothing to show, are left out with their nav
link.

## Owner colors and fonts

- **Accent** carries the hero sheet, the first category and the message form.
  **Main** carries About, the bowl, the third category and the close.
- Lime and pink are fixed: they are the bench's own pigments, and lime is the
  one arrow cell on every button.
- No text color is hard-coded against an owner color. `textOn` picks ink or
  white; `buttonOn` picks the button that stands out on that ground.
- **Font style:** "elegant" (the platform default) keeps Syne; "modern" sets
  headings in Instrument Sans; "soft" uses the shared rounded stack.

## Booking

Every Book button goes to the site's booking address. When that is our own
booking page, each service's and person's Book link opens it with that service
or person already chosen (`?service=`, `?staff=`). With an outside link, or no
online booking, those per-row links are left out.

## Interaction

- Hero: the stroke is brushed on and the bowl slides in once, on load.
- Gallery: pointing at a photo slides its film away so the true color shows.
- Buttons: the arrow cell's lime floods the label on hover.
- `prefers-reduced-motion`: all of it off, including smooth scrolling.

## Responsive

- Phones: photo first with the accent sheet pulled up over its lower edge;
  gallery alternates full-width and uneven pairs; category sheets run edge to
  edge with the tag beside the name; the rail scrolls sideways by itself.
- lg: hero words are capped at the photo's edge at every width; gallery on a
  12-column grid with offsets; menu rows beside the category name.

## Do

- Keep words off overlaps with photos: the owner's photo could be any color.
- Keep gallery films see-through: only pigments light enough to take ink text.
- Leave `.sheet` without a z-index or transform, or its film stops mixing with
  its neighbors.
- Label demo facts and reviews as samples (`SampleNote`).

## Don't

- Don't add outlines, shadows, rounded cards, gradients or a fifth shape.
- Don't turn the menu into tabs, or put swatch chips beside category names:
  that is Atelier's shade chart.
- Don't add template-only content fields.
- The demo's team portraits are sample photos and say so; a real site shows only the owner's own photos, or initials.

## Differences from the nearest templates

- **Atelier** is the closest idea: its north star is a colorist's shade chart.
  It is one brand color, a fashion serif, small swatch chips and a price menu
  whose field changes color as you switch tabs. Color Study has four pigments
  at once, overlap as its structure, a wide sans, cutouts and strokes, and an
  all-open menu.
- **Sundown Club** is also bright, but as signage: navy outlines, hard drop
  shadows, pills, arches and discs. Color Study has none of those.
- **Exhibit, Curl Assembly, Lido, Luxe**: no wall labels, magazine devices,
  café menu or quiet luxury here.
