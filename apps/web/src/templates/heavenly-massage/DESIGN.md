---
name: Heavenly Massage
description: Glam Site Studios' one-page massage and wellness template, an hour that starts in afternoon light and ends by candle.
colors:
  candle: "#e3a55a"
  on-candle: "#2a1d16"
  day: "#ebe2d5"
  linen: "#e3d6c6"
  sand: "#dacab8"
  clay: "#cfbca6"
  clay-target: "#b6987a"
  oak: "#4a3427"
  umber: "#2b1e17"
  night: "#1a120e"
  ink: "#2a1d16"
  cream: "#f4eadd"
  rule: "color-mix(in srgb, currentColor 16%, transparent)"
  footer: "#1a120e"
typography:
  display:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(3.25rem, 2.2rem + 4.4vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  display-close:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(3.25rem, 2rem + 5.6vw, 7rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3.4vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.01em"
  quote:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(2rem, 1.3rem + 2.8vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  feature:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(1.875rem, 1.3rem + 2.2vw, 3.25rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  fact:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.8rem + 2.4vw, 4rem)"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "'tnum' 1, 'lnum' 1"
  title:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.25
  lead:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  row:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.625
  figures:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    fontFeature: "'tnum' 1, 'lnum' 1"
  button:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  small:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
  note:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
rounded:
  none: "0px"
  field: "2px"
  pill: "9999px"
spacing:
  gutter-sm: "20px"
  gutter-md: "32px"
  gutter-lg: "48px"
  container: "1320px"
  header: "64px"
  section-sm: "80px"
  section-md: "112px"
  section-lg: "128px"
  column-gap: "48px"
components:
  button-book:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-book-evening:
    backgroundColor: "{colors.candle}"
    textColor: "{colors.on-candle}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  booking-strip-row:
    typography: "{typography.figures}"
    rounded: "{rounded.none}"
    padding: "14px 12px"
  menu-row:
    typography: "{typography.row}"
    rounded: "{rounded.none}"
    padding: "24px 12px"
  header:
    backgroundColor: "{colors.day}"
    textColor: "{colors.ink}"
    height: "64px"
  header-evening:
    backgroundColor: "{colors.night}"
    textColor: "{colors.cream}"
    height: "64px"
  contact-input:
    textColor: "{colors.cream}"
    rounded: "{rounded.field}"
    padding: "0.8rem 0.9rem"
  social-button:
    rounded: "{rounded.pill}"
    size: "44px"
---

# Design System: Heavenly Massage

Scope: this file describes the Heavenly Massage template only (`src/templates/heavenly-massage/`). The web app serves other templates and the platform site, each with its own look; nothing here applies to them. Colour values above are the demo defaults; `day`, `linen`, `sand`, `clay`, `candle`, `on-candle` and `footer` are computed from the owner's brand settings at render time.

## Overview

**Creative North Star: "The Evening Hour"**

The page is one appointment. It opens on the owner's warm stone in late-afternoon light, and each section's ground steps darker than the one above it: linen, sand, clay, then a clean drop into oiled oak, lamplit umber, and finally near-black night with a pool of candle light under the closing line. Scrolling is the hour slowing down. Nothing is scroll-jacked; the grounds simply change.

Instrument Serif speaks large and low, like a name on a treatment-room door. Figtree carries everything else, and every duration, price, hour and fact is set in tabular figures, so the numbers read as the interface. One saturated colour exists, the candle (the owner's main colour): the flame on the Book button, the "open today" mark, focus rings, selection, star ratings, and the filled buttons once the page has turned to evening.

Sections separate by their grounds and by soft `currentColor` hairlines; there are no cards or boxes. Photos are unframed rectangles with square corners on an oak placeholder. Buttons are the only round forms: full pills.

**Key Characteristics:**
- Grounds step from day to night, section by section, in a fixed order.
- A soft fall between grounds of the same text colour; a hard step where text flips from ink to cream.
- Instrument Serif headlines (weight 400, -0.01em), Figtree text, tabular figures for all numbers.
- Candle is the one saturated colour and appears only as light: flame, live dot, focus, stars, evening buttons.
- The hero is a working booking form; its choice carries into the menu and the booking link.
- Square photos and rows, pill buttons, hairlines not cards.

## Colors

Warm stone that darkens through clay and oak to umber night, lit by a single amber candle.

### Primary
- **Candle** (`candle`): the owner's main colour (`brand.primaryColor`), amber by default. The flame on daytime Book buttons, the live "open today" dot and today's mark in the hours, focus outlines (2px, 3px offset), text selection, review stars, the fill of Book buttons and the contact submit on evening grounds, the radial light in the close, and (when it reads 3:1 on the footer) the footer's Book pill.
- **Text on Candle** (`on-candle`): ink or cream, whichever contrasts more with the candle. Ink with the default amber.

### Secondary: the day grounds
- **Day** (`day`): the owner's accent colour (`brand.accentColor`), warm limewashed stone by default. The hero ground and the daytime header.
- **Linen** (`linen`): day mixed 16% toward `clay-target`. Featured treatments.
- **Sand** (`sand`): day mixed 32% toward `clay-target`. The treatment menu.
- **Clay** (`clay`): day mixed 52% toward `clay-target`. The story.
- **Clay Target** (`clay-target`): fixed warm clay the three day grounds are mixed toward. Never used as a ground itself.

### Tertiary: the evening grounds (fixed)
- **Oiled Oak** (`oak`): what clients say. Also the placeholder fill behind every photo frame and the map.
- **Lamplit Umber** (`umber`): questions, and visit with contact.
- **Night** (`night`): the close, the root background, the evening header (86% with backdrop blur), and the default footer.

### Neutral
- **Ink** (`ink`): fixed warm near-black. Text on every day ground; the daytime Book button.
- **Cream** (`cream`): fixed. Text on evening grounds and over the phone hero photo; text on the daytime Book button.
- **Hairline** (`rule`): `currentColor` at 16% (14% in the hours list, 18% between reviews, 12% in the header and phone menu, 22% around round icon buttons) so rules follow whichever text colour the ground computed.
- **Footer** (`footer`): the owner's footer colour when it is a valid `#rrggbb`, otherwise night. Text on it is ink or cream by contrast; its Book pill is the candle when that reads 3:1, otherwise the footer's text colour.

### Named Rules
**The Falling Light Rule.** Section grounds run in one order and only ever get darker: hero `day`, featured treatments `linen`, menu `sand`, story `clay`, reviews `oak`, FAQ `umber`, visit and contact `umber`, close `night`. A hidden section drops out of the order; the rest keep their own steps. A new section takes a step in this order, never a ground outside it.

**The Hard Step Rule.** A section falls from the ground above it as a linear gradient over its first `clamp(7rem, 16vw, 15rem)`, but only when both grounds take the same text colour. Where the computed text flips from ink to cream (with defaults, clay into oak), the section starts flat on its own ground with no gradient: a beige fog into oak reads as dirt. The hero is always flat.

**The One Candle Rule.** The candle is the only saturated colour and is used as light, not decoration: flame, live dot, focus, selection, stars, the close's glow, and button fills on evening grounds. Never as a section ground, body text or rule colour.

**The Computed Text Rule.** No text colour is hard-coded against an owner colour. Text on every ground, the candle and the footer is ink or cream, whichever contrasts more (`textOn` in `look.ts`).

## Typography

**Display Font:** Instrument Serif 400, with italic (fallback Georgia, serif), via `--hm-display`.
**Body Font:** Figtree 300 to 900 variable (fallback ui-sans-serif, system-ui, sans-serif).

**Character:** A light, tall, quiet serif set large and tightly led against a plain friendly grotesk. The serif never goes bold; hierarchy comes from size and leading. Every number is tabular and lining.

### Hierarchy
Serif (`--hm-display`, weight and tracking from the font choice, balanced wrap):
- **Display** (clamp 3.25 to 6rem, 0.92): the hero H1.
- **Display Close** (clamp 3.25 to 7rem, 0.92, max 14ch): the closing line.
- **Headline** (clamp 2.5 to 4.5rem, 0.98): every section `h2`. The footer name is a near sibling (clamp 2.75 to 4.5rem, 0.95); the contact heading under Visit steps down (clamp 2 to 3.25rem, 1.02).
- **Quote** (clamp 2 to 3.75rem, 1.08, max 22ch): the lead review.
- **Feature** (clamp 1.875 to 3.25rem, 1.02): featured treatment names.
- **Fact** (clamp 2.5 to 4rem, 1, tabular): story fact values.
- **Title** (2rem, 1.25): menu category names and the Visit street. Phone menu links 1.75rem; header wordmark 1.375rem, 1.625rem from `sm`.

Figtree:
- **Lead** (400, 1.125rem, 1.625): story paragraphs (max 60ch), supporting reviews, the close body.
- **Row** (600, 1.125rem, 1.375): menu treatment names. FAQ questions use the same size at 500.
- **Body** (400, 1.0625rem, 1.625): hero subline (max 42ch), section intros, directions, contact intro, tagline.
- **Figures** (1rem, tabular): menu durations and prices (price 600), the hours list, the strip's treatment names (500), FAQ answers, contact values.
- **Button** (600, 0.9375rem): Book buttons, the strip legend, "See all treatments". The header Book is 0.875rem.
- **Small** (400, 0.9375rem): header and footer nav, menu descriptions, captions, review signatures (name 600), fact labels, contact channel labels, open today.
- **Note** (500, 0.8125rem, at 70%): "Your choice", the demo-only sample note, the footer legal row.

### Named Rules
**The Font Choice Rule.** Headlines read `--hm-display`, `--hm-display-weight` and `--hm-display-tracking`, never a family directly. `brand.font` "elegant" (the platform default) keeps Instrument Serif at 400 and -0.01em; "modern" sets headlines in Figtree at 600 and -0.035em; "soft" uses the platform's shared soft stack (`SOFT_FONT_STACK`) at 600 and -0.035em. Figtree text stays in every choice.

**The Figures Rule.** Every duration, price, time, phone number and fact value is set with tabular, lining figures (`tnum`, `lnum`).

## Layout

- **Container:** max 1320px, side gutters 20 / 32 / 48px (base / `sm` / `lg`). Twelve-column grid from `lg` with 48px column gaps.
- **Rhythm:** sections pad 80px, 112px from `md`, 128px from `lg`; the close pads 112px, 160px from `md`. Heading to content 40 to 80px.
- **Header:** sticky, 64px. It reads the `data-tone` of the section under its midline and takes that light: day at 88% with ink text, or night at 86% with cream text, both with backdrop blur, cross-fading over 500ms. Anchored sections offset by it.
- **Hero (desktop):** the room photo bleeds from the top-left edge across columns 1 to 7 at `min(100svh - 4rem, 920px)`; columns 8 to 12 carry the H1 low in the upper row and the subline, booking strip and "Open today" beneath it.
- **Hero (phone):** the H1 shares one grid cell with the photo (min 56svh), sitting on its lower edge in cream over a night gradient (80% to transparent across the bottom 60%), so a long headline grows the photo rather than spilling off it. The subline and booking strip follow straight after on the day ground. An owner `mobileImage` replaces the photo below `lg` when set.
- **The Carried Choice.** The treatment chosen in the hero's booking strip is shared in memory with the menu, which marks that row with a 6% ink wash and "Your choice". The strip's Book link and every menu row's Book link append `?service=<id>` when the booking target is the platform's own `/book` page; partner links and `#contact` are left alone.
- **Featured treatments:** a sticky 4:5 frame in columns 1 to 5 crossfades to the name pointed at or focused in columns 8 to 12 (unpointed names dim to 55%); phones show a 4:5 thumbnail beside each name instead.
- **Menu:** heading in columns 1 to 5, intro in 7 to 12; each category name sticks in columns 1 to 4 beside its rows in 5 to 12. Every treatment row has its own anchor (`#treatment-<id>`); categories are `#menu-<id>`.
- **Story:** a 4:5 photo (5:4 from `sm` to `lg`) in columns 1 to 6, text bottom-aligned in 8 to 12, then up to four facts across a hairline (two columns on phones).
- **Reviews:** one lead quote large, the rest in two or three columns under a hairline.
- **FAQ:** heading and "Ask us" in columns 1 to 4, questions in 5 to 12.
- **Visit and contact:** address, directions, hours in columns 1 to 5 beside the map (min 360px) in 6 to 12; contact follows in the same section under a hairline, channels left and the shared form in columns 7 to 12.
- **Photos:** owner photos are any aspect; each frame fixes its own aspect and crops with `object-fit: cover` over oak.
- **No bottom booking bar.** The sticky header's Book button is always in reach.

## Elevation & Depth

Flat. Depth is light: the grounds darken down the page, the hero photo settles out of a dimmer state, and the close carries a radial candle glow (`radial-gradient(48% 36% at 50% 60%)`, candle 24% to 7% to transparent). The only true shadows are glows of the candle itself: the flame's 10px halo and the live dot's 4px ring. The header's bottom edge is a hairline; the section seam carries a 1px `box-shadow` in the previous ground only to hide fractional-pixel gaps.

The map is toned for the evening half: `invert(0.92) hue-rotate(180deg) grayscale(0.5) sepia(0.55) brightness(0.8) contrast(0.92)`, so nothing on the evening grounds is lighter than oak.

**The Light Not Lift Rule.** No cards, drop shadows or floating panels. Anything that glows is the candle; everything else separates by ground or hairline.

## Shapes

Two shapes only. Square: photo frames, booking strip rows, menu rows, the map, the review and FAQ lists. Pill: every button (Book, footer Book, contact submit, the 44px round menu toggle and social buttons, the radio marks). Contact fields are almost square (2px); focus outlines round at 2px. The flame is a teardrop (`50% / 62% 62% 38% 38%`, 8 by 12px); the live dot is an 8px circle.

## Components

### Book button (the primary action)
Quiet, warm, clearly the way in.
- **Shape:** full pill, min-height 48px, padding 0 24px, Figtree 600 at 0.9375rem, a 16px right arrow after the label.
- **Day:** ink with cream text, led by the lit flame. Hover mixes 14% candle into the ink.
- **Evening:** candle fill with `on-candle` text and no flame (the button is the light). Hover mixes 12% white in.
- **Press / hover:** scale 0.98 on press; the arrow moves 2px right on hover; colour transitions 300ms.
- **Header version:** 44px high, 0.875rem, reading "Book" on phones; follows the header's tone (ink with flame by day, candle by evening).
- **Footer version:** a plain pill in the footer pop colour, no flame or arrow.

### Text link
Figtree 600 underlined at 35% of its colour, 0.28em offset, 1px; the underline firms on hover, with a 16px arrow that moves 2px. Inline links (channels, "See all treatments", "or call") use the same underline without the arrow.

### Booking strip (signature)
The first screen's working booking form. A "Choose a treatment" legend over up to four treatments (the first bookable of each category, then the next ones) between ink hairlines at 16%. Each row: an 18px round radio, the name (500), then duration at 70% and price, tabular, separated by a quiet dot. The chosen row takes a 7% ink wash (4% on hover) and its radio fills with an 8px ink dot that scales in over 300ms. Below: "Continue to booking" (carrying `?service=`) and "See all treatments". Radio focus draws the candle outline.

### Treatment menu
Category name in the serif, sticky beside its rows. Each row: name (600) and description at 75% (max 56ch), duration at 70% and price (600) in tabular figures, and a "Book" text link with arrow that carries the treatment's `?service=`. Hairlines at 16% of `currentColor`. The carried choice washes its row at 6% ink over 500ms.

### Featured treatments
A hairline list of serif names with a 20px arrow; pointing slides the name 8px right and the arrow 4px, dims the others to 55%, and crossfades the sticky frame (opacity 700ms, scale 1.03 to 1 over 1200ms).

### Navigation
Header nav links at 80%, full on hover, from `lg`. Below `lg`, a 44px round toggle opens an in-header sheet: serif links at 1.75rem between hairlines; Escape closes and focus moves to the first link.

### Hours
"Open today" with the live dot and today's times in tabular figures, worked out in the browser in the studio's time zone; nothing renders until the day is known. The week list marks today with the dot and 600 weight; closed days sit at 60%.

### FAQ
Questions as full-width buttons (min-height 64px) between hairlines; a thin plus rotates 45deg to a cross over 500ms; the answer opens by animating `grid-template-rows` 0fr to 1fr over 420ms.

### Reviews
The lead quote in the serif, others in Figtree; star ratings in candle (16px) above each; signed with the name (600) and source at 70%.

### Contact form
The shared form restyled for umber: labels cream at 78%, fields cream at 5% with a 22% cream border and 2px corners, candle border plus 1px candle ring on focus, a candle pill submit, a pale coral error colour (`#f2b8a8`).

### Close
Night ground with the candle glow: the closing line, a body line, an evening Book button and "or call" with the number.

### Footer
Owner footer colour (night by default): the name in the serif, tagline and statement, the footer Book pill, a nav column, address and contacts with social buttons, and a legal row under a hairline.

### Motion vocabulary
Easing `cubic-bezier(0.16, 1, 0.3, 1)` throughout. One hero entrance: the photo settles from scale 1.045 and 82% brightness over 1800ms; the H1, subline and strip lift 14px from transparent over 1100ms at 0, 120 and 220ms. Everything is visible from the first frame without JS. Entrances are gated by `prefers-reduced-motion: no-preference`; treatment crossfades and FAQ opening drop their transitions under reduced motion.

### Photo provenance
The demo hero (`room.jpg`) and story (`room-evening.jpg`) photos ship in `public/templates/heavenly-massage/`, cropped from the pre-existing AI-generated `hero.png` and `hero-secondary.png` (origin embedded in each JPEG as a comment); the first featured treatment reuses `hero-mobile.webp`, a pre-existing AI-generated image from before this redesign (provenance in its `.webp.json`); the other three featured photos are free-licence Unsplash images hot-linked from `images.unsplash.com`. All are listed in `heavenlyMassageDemo` in `packages/shared/src/demo.ts`.

### Unshipped ceiling
The direction calls for limewashed plaster grounds. The build ships flat colour grounds; a limewashed plaster raster texture is waiting on image generation and is not part of the system until it ships.

## Do's and Don'ts

### Do:
- **Do** give a new section a step in the Falling Light order and pass it through `Section` so it falls from the ground above and tells the header its tone.
- **Do** compute text colour for every owner-supplied ground with `textOn`; never set ink or cream against an owner colour by hand.
- **Do** keep the candle to light: flame, live dot, focus, selection, stars, the close's glow and evening button fills.
- **Do** set every duration, price, time and fact in tabular, lining figures.
- **Do** set headlines through `--hm-display*` so the owner's font choice applies.
- **Do** carry the chosen treatment into booking with `bookWith` (`?service=`) on any new Book link.
- **Do** use the ink-with-flame Book button on day grounds and the candle Book button on evening grounds.
- **Do** frame owner photos at a fixed aspect over oak.

### Don't:
- **Don't** blend a gradient across a step where text flips between ink and cream.
- **Don't** add cards, boxes or drop shadows; separate by ground or hairline.
- **Don't** introduce a second saturated colour or use the candle as a ground or body text.
- **Don't** round photo frames or rows; only buttons and round controls are pills.
- **Don't** add a fixed bottom booking bar.
- **Don't** add template-only content fields; everything comes from the shared site-content schema.
