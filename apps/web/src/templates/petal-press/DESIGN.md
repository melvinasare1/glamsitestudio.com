---
name: Petal Press
description: Glam Site Studios' one-page nail studio template, a nail studio imagined as a botanical printmaking workshop.
colors:
  paper: "#fdf1d8"
  sheet: "#fffaf0"
  ink: "#221c1a"
  leaf: "#1b6e43"
  coral: "#f2553d (owner main colour)"
  marigold: "#ffb01f (owner accent colour)"
  hero-bloom: "marigold, lightened only as far as ink over it needs (6:1)"
  footer: "#221c1a (owner footer colour)"
typography:
  display:
    fontFamily: "Londrina Solid 900"
    use: "wordmark, headings, packet names, prices, buttons, team names"
    h1: "phones clamp(3.75rem, 17.5vw, 7rem); from lg clamp(5.5rem, 1.5rem + 7vw, 9rem); line-height 0.88; both capped by the headline's longest word"
  body:
    fontFamily: "Schibsted Grotesk (400-800)"
    use: "everything else, including service names and descriptions"
---

# Petal Press

**North star:** a nail studio imagined as a botanical printmaking workshop,
where flowers become bold, wearable patterns.

**Brand story:** a printmaker looks hard at a flower, then works out how few
marks it needs. Petal Press thinks about nails the same way: sketch first,
cut away what isn't needed, print it bold.

## What makes it Petal Press

1. **Five cut flowers.** Marigold, poppy, daisy, anemone and tulip, drawn as
   linocuts: a solid petal layer, a key layer in ink, and knife cuts that show
   the ground through. They come from `apps/web/scripts/petal-press-blooms.mjs`
   (seeded, so the same every run). Edit the script, not `blooms.ts`.
2. **Rough print against glossy nails.** Ink grounds and blooms carry a fleck
   texture and uneven knife-cut edges. Photos never do: they stay sharp and
   glossy, so the nails are the finest detail on the page.
3. **Services as seed packets.** Each category is an open packet: the printed
   front with its flower, name, count and lowest price, beside a sheet with
   every service, time and price. Nothing is hidden behind a tab.
4. **Re-inking.** `inkings()` makes five colourways from the owner's two
   colours plus leaf, paper and ink. Every flower on the page uses one.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | paper | Name or logo, links (phones: Menu), Book as a full-height block |
| Hero (`hero`) | paper | Headline printed over one giant daisy, knife-cut photo |
| Work (`gallery`) | paper | Square photos in a half-drop repeat; print blocks fill gaps |
| Story (`about`) | light coral | Photo, story, facts |
| Prices (`services`) | paper | Seed packets, alternating sides from md |
| Team (`team`) | paper | Photo if there is one, otherwise initials on a flower block |
| Reviews (`reviews`) | ink | Star ratings drawn as flowers, with a text label |
| Questions (`faqs`) | paper | Native `<details>`, leaf marker |
| Close (`booking`) | coral | One large poppy, Book (or Call without online booking) |
| Visit (`visit` + `contact`) | leaf | Street, hours, map, message form on a sheet |
| Footer | footer colour | Name, links, contact, policies |

Sections that are switched off or empty are left out, along with their links.

## Owner colours and fonts

- **Main colour** inks the close, the story's tint and half the flowers.
  **Accent** inks the hero flower and the first packet.
- Text on any ink flips between ink and sheet by contrast. A bloom too close
  to its ground is swapped for ink or sheet.
- **Font style:** "elegant" (the default) keeps Londrina Solid; "modern" uses
  Schibsted Grotesk; "soft" the shared rounded stack.

## Interaction and motion

- Some prints start slightly out of register and settle as they scroll in,
  using CSS view timelines. Browsers without them show the finished print.
- Buttons press down; the question marker turns; today's hours are marked.
- The phone menu is a native `<dialog>`: focus, Escape and inert background
  come from the browser.
- `prefers-reduced-motion` turns all animation and transitions off.

## Do

- Keep each flower large and singular, or in a block. One idea per section.
- Keep prices on the plain sheet, away from texture.
- Keep demo facts and reviews labeled as samples (`SampleNote`).

## Don't

- Don't tile flowers behind text or use them as wallpaper.
- Don't add texture, filters or frames to nail photos.
- Don't add watercolor, script lettering, pastel florals or gold.
- Don't add template-only content fields.

## Differences from the nearest templates

- **Sundown Club** (also nails, also sunny): resort signage, script lettering
  and sun shapes. Petal Press is cut flowers in block lettering, a staggered
  pattern gallery and packets instead of signs.
- **Lido** (also bright and flat-coloured): café shopfront with a serif and
  awnings. Petal Press has no storefront motif, and its shapes are rough-cut.
- **Color Study** (also about pigment): a clean mixing bench of swatches.
  Petal Press prints with colour; it doesn't catalogue it.
- **Exhibit / Atelier / Luxe**: photo-led and restrained, with fine type.
  Petal Press leads with illustration and heavy type.
