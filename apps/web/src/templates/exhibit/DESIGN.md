---
name: Exhibit
description: Glam Site Studios' one-page hair salon template, hung like a contemporary gallery show.
colors:
  show: "#2b30e8"
  show-deep: "#2226ba"
  show-text: "#2b30e8"
  on-show: "#f0f0ee"
  floor: "#d9dad5"
  on-floor: "#121212"
  footer: "#121212"
  on-footer: "#f0f0ee"
  wall: "#f0f0ee"
  ink: "#121212"
  rule: "rgba(18, 18, 18, 0.16)"
  quiet: "color-mix(in srgb, #121212 68%, transparent)"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(3.5rem, 1rem + 8.6vw, 9rem)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.75rem, 1.6rem + 4.6vw, 6rem)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  room:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 1.8rem + 2.6vw, 4.25rem)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  quote:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.25rem, 1.2rem + 3.9vw, 5.25rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  lead:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1.3vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.22
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  subline:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  data:
    fontFamily: "Fragment Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
    fontFeature: "'tnum' 1"
  button:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.005em"
  nav:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
  wordmark:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.03em"
rounded:
  none: "0px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "40px"
  container: "1440px"
  header-sm: "60px"
  header-lg: "68px"
  section-sm: "80px"
  section-lg: "112px"
  stack-sm: "48px"
  stack-lg: "64px"
components:
  block-show:
    backgroundColor: "{colors.show}"
    textColor: "{colors.on-show}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 18px 14px 20px"
    height: "52px"
  block-show-hover:
    backgroundColor: "{colors.show-deep}"
  block-wall:
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 18px 14px 20px"
    height: "68px"
  block-wall-hover:
    backgroundColor: "{colors.white}"
  block-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 18px 14px 20px"
    height: "52px"
  block-ink-hover:
    backgroundColor: "{colors.show}"
    textColor: "{colors.on-show}"
  rail-arrow:
    rounded: "{rounded.none}"
    size: "48px"
  room-tab:
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    height: "56px"
  header:
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
    height: "{spacing.header-lg}"
  index-sheet:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall}"
  viewer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall}"
---

# Design System: Exhibit

Scope: this file describes the Exhibit template only (`src/templates/exhibit/`). The web app serves other templates and the platform site, each with its own look; nothing here applies to them.

## Overview

**Creative North Star: "The Gallery Show"**

Exhibit hangs a salon's work the way a contemporary gallery hangs a show. A cool white wall carries black vinyl type set huge and tight; photos hang as square-cornered works on one centre line with numbered wall labels; the price list is a room sheet whose rooms re-hang the section; reviews are the visitors' book. One show colour (the owner's main colour, electric ultramarine by default) owns whole regions instead of decorating small ones.

The pacing is slow and roomy: acres of wall, 80 to 112px section rhythm, big headings with plain body copy under them. Catalogue numbers (No. 01, Room A, A03, 01 / 12) are real anchors, set in a mono that appears only beside data. There are no cards, no shadows and no pills; regions separate by changing ground or by a hairline.

Everything is owner content from the shared schema. The show colour, floor and footer come from the owner's brand settings; text on each is computed. The grotesk vinyl is the identity, so the owner's font choice changes its weight and tracking (or swaps in the rounded face) but never turns it into a serif.

**Key Characteristics:**
- Fixed wall and ink; the owner's colours fill whole regions.
- Familjen Grotesk is both the vinyl and the body face; Fragment Mono is catalogue data.
- Square everything; hairlines and ground changes instead of elevation.
- Works hung on a shared centre line with wall labels, not a card grid.
- One button (the Block), one text link.

## Colors

A cool gallery white and near-black ink, a concrete-grey floor, and one saturated show colour that owns regions.

### Primary
- **Show Colour** (`show`): the owner's primary colour, electric ultramarine by default. Fills every Book block on wall or floor, the whole visitors' book section, the whole close, text selection, the caret, and the small squares that mark the selected room tab and today's hours.
- **Deep Show** (`show-deep`): Book block hover. Computed as the show colour mixed 20% toward black.
- **Show Text** (`show-text`): the show colour nudged toward black or white in 10% steps until it reads 4.5:1 on the wall. Used only for the text link's underline colour on hover. With the default it is the show colour unchanged.

### Secondary
- **Concrete Floor** (`floor`): the owner's accent colour, concrete grey by default. Ground for About (wall text), Team (artists) and Visit, and the placeholder fill behind every photo frame on the wall.

### Neutral
- **Wall** (`wall`): fixed. Page ground, the hero, services hang, room sheet, gallery, FAQ, header. Text on the show colour and ink. Placeholder fill behind photos on the floor.
- **Ink** (`ink`): fixed. All text on the wall, the phone index sheet, the gallery viewer, the default footer ground.
- **Hairline** (`rule`): ink at 16% for rules between rows on the wall. Rules on owner grounds are `currentColor` at 22 to 35% so they follow the computed text colour.
- **Quiet** (`quiet`): ink at 68% for secondary text on the wall (intros, descriptions, catalogue lines). On owner grounds secondary text drops to 75 to 85% opacity of the computed text colour instead.
- **Footer** (`footer`): the owner's footer colour, ink by default.

### Named Rules
**The Whole Wall Rule.** The show colour owns whole regions (the visitors' book, the close) or solid Book blocks. Beyond those, it appears only as the 8 to 10px squares that mark a selected state (current room, today's hours) and as selection and caret colour.

**The Computed Text Rule.** No text colour is hard-coded against an owner colour. On the show colour, floor and footer, text is ink or wall, whichever has more contrast (`--ex-on-show`, `--ex-on-floor`, `--ex-on-footer`). Show-coloured text on the wall reads `--ex-show-text`.

**The Fixed Wall Rule.** Wall (`#f0f0ee`) and ink (`#121212`) are not owner settings. Only show, floor and footer change.

## Typography

**Display Font:** Familjen Grotesk (fallback Helvetica Neue, Arial, sans-serif), loaded at 400, 500, 600, 700.
**Body Font:** Familjen Grotesk.
**Data Font:** Fragment Mono 400 (fallback ui-monospace, Menlo, monospace), tabular figures.

**Character:** One grotesk does all the talking: set huge, tight and balanced as wall vinyl at line-height 0.9, and plain at body sizes. A Helvetica-derived mono sits beside it like the printed numbers on a gallery label.

### Hierarchy
- **Display** (vinyl, clamp 3.5 to 9rem, 0.9): hero headline, each word rising in turn. The close heading uses the same scale (clamp 3.25 to 9rem, max 14ch).
- **Headline** (vinyl, clamp 2.75 to 6rem, 0.9): every section `h2`.
- **Room** (vinyl, clamp 2.5 to 4.25rem): the open room's name in the room sheet. Artist names use vinyl at clamp 2 to 3.75rem; phone index links at 2.5rem.
- **Quote** (vinyl, clamp 2.25 to 5.25rem, 0.98, max 22ch): the lead entry in the visitors' book. Reviewers' names in the heading weight. The visitors' book heading itself is small vinyl (clamp 1.75 to 2.75rem) so the quote leads.
- **Lead** (500, clamp 1.5 to 2.25rem, 1.22, max 30ch): the first paragraph of the About wall text. The Visit address is a sibling at 600, clamp 1.75 to 2.75rem, 1.08.
- **Title** (600, 1.375rem): work names on the hang. Room sheet rows and FAQ questions at 1.1875rem (FAQ 1.3125rem from `md`).
- **Subline** (400, 1.1875rem, 1.3125rem from `md`, 1.5): hero subheadline and close body.
- **Body** (400, 1.0625rem, 1.7): paragraphs at 34 to 60ch; secondary copy 0.9375 to 1rem.
- **Data** (Fragment Mono, 0.8125rem, 1.4, tabular): work numbers, categories, durations, prices, room letters, hours, specialities, ratings written as "5 / 5", the viewer counter.

### Named Rules
**The Vinyl Rule.** Every heading reads `--ex-heading`, `--ex-heading-weight` and `--ex-heading-tracking`, never a family or weight directly. Font choice "elegant" (the platform default) sets the grotesk at 500 and -0.035em; "modern" sets it at 700 and -0.045em; "soft" swaps in the platform's shared rounded stack at 700 and -0.045em. No choice swaps in a serif.

**The Catalogue Rule.** Fragment Mono is for numbers and catalogue data beside the work. Never for prose, headlines or buttons.

## Layout

- **Container:** max 1440px, side gutters 16 / 24 / 40px (base / sm / lg). Twelve-column grid at `lg` (`md` for section heads), gap 24px.
- **Rhythm:** sections pad 80px, 112px from `md`. Section heading to content 48px, 64px from `md`. Section heads split 7 + 5: heading left, intro or controls bottom-aligned right.
- **Header:** sticky, 60px, 68px from `lg`; anchored sections offset by it.
- **Hero:** wall ground. Headline across cols 1 to 7; one 4:5 portrait hung off-centre at cols 7 to 11, its top just below the first headline line; the wall label hangs at the photo's lower left. Subline, Book block and "See prices" sit under the headline. Phones: headline, then Book and See prices (first screen), then the portrait at 86% width pushed right with the label as a wall-coloured tag over its foot, then the subline.
- **Section order and grounds:** hero (wall), services hang (wall), about (floor), room sheet (wall), gallery (wall), team (floor), visitors' book (show), FAQ (wall), visit (floor), close (show), footer (owner footer colour).
- **Services hang:** a horizontal scroll-snap rail. Frames cycle 3:4, 4:3, 1:1, 2:3 at different widths, each vertically centred in a fixed wall band (106vw / 27rem / 29.5rem) so every work shares one centre line and every label one top edge.
- **Gallery hang:** the first work hung large (4:5 on phones, 3:2 from `sm`, inset one column on desktop), then a six-step asymmetric two-per-row hang on 12 columns with staggered top offsets. Phones: one column whose frames alternate width (74 to 100%) and side.
- **Artists:** names list in cols 6 to 12 with one sticky 4:5 portrait in cols 1 to 5 that changes to the hovered or focused artist. Phones put each portrait (3:4) beside its name.
- **Footer:** statement (4 cols) and a 4-column site map (8 cols), a legal row, then the salon name as one line of vinyl sized to span the page and cropped by its foot.
- **Photos:** owner photos are any aspect; every frame sets its own aspect and crops with `object-fit: cover` over a floor fill (wall fill on floor grounds).
- **No bottom booking bar.** The sticky header carries the Book block at all times.

## Elevation & Depth

Flat. Depth comes from the ground changing from wall to floor to show colour, and from hairlines. The only shadow-like device is the scrolled header's 1px hairline (`0 1px 0` rule colour). The gallery viewer is a full-screen ink field, not a floating panel.

**The Wall Is Flat Rule.** No cards, no drop shadows, no floating panels. A region separates by changing its ground or by a hairline.

## Shapes

Square everywhere: Block buttons, arrow buttons, photo frames, room tab and hours markers (10px and 8px squares), inputs, the viewer. Rules are 1px; the top rule of a data list (room rows, FAQ) is solid ink, rows between are the 16% hairline. Inputs are a single bottom rule, no box.

## Components

### Block (the one button)
A square slab with a right arrow that travels on hover.
- **Shape:** square (0px), min-height 52px, padding 14px 18px 14px 20px, label left and a 20px arrow right with at least 40px between them; 600 at 1.0625rem. External links swap to an up-right arrow and add a screen-reader "(opens in a new tab)".
- **Show:** on wall or floor grounds; hover deepens to `show-deep`.
- **Wall:** on the show colour (the close, 68px tall at 1.1875rem); hover to white.
- **Ink:** defined for light grounds already carrying the show colour; hover turns show.
- **Hover / Press:** arrow moves 4px right over 320ms; press scales to 0.97 over 160ms. Hover only on fine pointers.

### Text link
500 weight with a 1px underline at 0.28em offset. On hover the underline drops to 0.42em and takes `show-text`. Min-height 44px (40px in the footer). Social links are words with a small 16px icon beside them.

### Header and phone index
Wall-coloured sticky bar: wordmark (or logo, 32px high) left, a text nav with a 1px underline that draws from the left on hover, and the Book block bolted flush to the right edge at full header height. Phones swap the nav for a "Menu" / "Close" word button that opens a full-height ink index: numbered rows (mono 01, 02...) of 2.5rem vinyl links between wall hairlines, rows rising 10px with a 40ms stagger, and a full-width Book block. Escape closes, focus is trapped, the page behind is locked.

### Services hang (signature)
Works on one centre line, each with a wall label below: title, a mono line "No. 01 · Category", a short description, mono price and duration, and "Book" and "Full prices" text links. Desktop adds two 48px square outlined arrow buttons that scroll the rail by 80% and fade to 25% at its ends.

### Room sheet (signature)
Categories as lettered rooms (A, B, C...) in a tab row between hairlines: 1.0625rem 600 labels with a mono letter and a 10px square that fills show colour when selected; unselected tabs sit at 50%. The open room shows its name in vinyl, "Room A · 6 services" in mono, and a Book block (desktop beside the list, phones under it). Rows are a 4-column grid: mono row number (A01), name and description, mono duration, mono price, over an ink top rule and hairline rows that tint 4% ink on hover. Choosing a room re-hangs it: the name wipes in from the left (640ms in-out) and rows rise 0.35em, 30ms apart (520ms). Full ARIA tabs with arrows, Home and End; `#menu-<category>` opens a room.

### Gallery hang and viewer
Each work is a button with a zoom-in cursor and a label under it (mono number, caption). Opening a work shows a full-screen ink dialog: mono counter top left, close top right, the photo contained, arrow buttons at the sides (under the caption on phones), arrow keys and 48px swipes to walk, Escape to close.

### Artists
Vinyl names with role (500) and mono specialities joined by " / ", a short bio and a "Book with <first name>" text link, between `currentColor` hairlines on the floor. The sticky portrait crossfades (360ms) to whoever is pointed at or focused and carries a mono name tag on a wall strip at its foot.

### Visitors' book
A whole show-colour section: the lead entry set in vinyl, the rest as signed entries in three columns, each signed with the name (600) and a mono line of source and rating ("Google · 5 / 5"). Ratings are written, never drawn as stars.

### FAQ
Native `details` under a sticky vinyl heading: questions at 600 with a plus that rotates 45deg to a cross (320ms); answers open by animating height where the browser supports `interpolate-size`.

### Visit
Floor ground. The address set large as a front-desk sign, directions, "Get directions", contact channels as a three-column list, the week's hours as a timetable with today in 600 weight and marked by an 8px show square, a greyscale map, and the shared contact form restyled with bottom-rule inputs and an ink submit.

### Close
A whole show-colour wall at least min(88svh, 52rem) tall: the booking line in display-scale vinyl at top, body and a mono "Open Tue – Sat · street" line bottom left, the wall-tone Block plus call and WhatsApp text links bottom right.

### Footer
Owner footer colour, statement and Book text link, a mono-headed site map (Index, Services, Visit, Contact), legal row with a policies disclosure, and the salon's name in vinyl at `min(27, 190 / name length)vw`, line-height 0.72, cropped by the page foot.

### Motion vocabulary
Easing `cubic-bezier(0.23, 1, 0.32, 1)` for movement, `cubic-bezier(0.77, 0, 0.175, 1)` for the room-title wipe. Three moments and nothing else moves: the hero hang (the portrait frame drops 28px while unclipping top to bottom over 1200ms, the photo settles from scale 1.08 over 1600ms, headline words then subline then actions rise 0.35em, 90ms apart from 120ms, the wall label fades in at 900ms), the room re-hang, and the viewer fade (dialog 260ms, image 380ms). Entrance animations are gated by `prefers-reduced-motion: no-preference`; the platform's global reduced-motion rule flattens every remaining transition.

## Do's and Don'ts

### Do:
- **Do** read every colour from the `--ex-*` variables and compute text colour for any owner-supplied ground.
- **Do** give a new region a whole ground (wall, floor, show or ink) rather than a card on a ground.
- **Do** hang photos in fixed-aspect square frames with a floor fill (wall fill on the floor), and label them with a mono catalogue number.
- **Do** set numbers, durations, prices and times in Fragment Mono with tabular figures.
- **Do** use the Block for every booking action and the text link for everything else.
- **Do** keep hover effects behind `(hover: hover) and (pointer: fine)` and presses at 0.97.

### Don't:
- **Don't** round any corner or use pill shapes.
- **Don't** add drop shadows or elevated cards.
- **Don't** sprinkle the show colour as small text or icons; use it as a region, a Block, or a selected-state square.
- **Don't** set a heading family or weight directly; use the `--ex-heading*` variables so the owner's font choice applies.
- **Don't** draw ratings as stars; write them as "5 / 5".
- **Don't** add a fixed bottom booking bar; the header's Book block is always in reach.
- **Don't** add template-only content fields; everything comes from the shared site-content schema.
