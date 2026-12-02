---
name: Atelier
description: Glam Site Studios' flagship one-page hair salon template, built like a colour bar's shade chart.
colors:
  brand: "#9a1628"
  brand-deep: "#7e1221"
  brand-on-ink: "#c2737e"
  ink: "#1a0f10"
  paper: "#f6f4f3"
  clay: "#ead9d3"
  rule: "rgba(26, 15, 16, 0.14)"
  white: "#ffffff"
  shade-ink: "#1a0f10"
  shade-copper: "#7d3518"
  shade-ash: "#dcd8d4"
  shade-honey: "#c8955a"
  shade-chestnut: "#4a2c24"
  shade-rose: "#ead9d3"
typography:
  display:
    fontFamily: "Gloock, Didot, Georgia, serif"
    fontSize: "clamp(2.75rem, 1.05rem + 5.5vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Gloock, Didot, Georgia, serif"
    fontSize: "clamp(2.25rem, 1.4rem + 3.2vw, 4.25rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.015em"
  statement:
    fontFamily: "Gloock, Didot, Georgia, serif"
    fontSize: "clamp(1.75rem, 1.05rem + 2.4vw, 3.25rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Gloock, Didot, Georgia, serif"
    fontSize: "1.625rem"
    fontWeight: 400
    lineHeight: 1.15
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  price:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 85"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.14em"
    fontVariation: "'wdth' 78"
  button:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.12em"
    fontVariation: "'wdth' 85"
  wordmark:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.32em"
    fontVariation: "'wdth' 118"
rounded:
  none: "0px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "40px"
  container: "1360px"
  header: "64px"
  section-sm: "80px"
  section-lg: "112px"
  stack-sm: "40px"
  stack-lg: "56px"
components:
  button-brand:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
    height: "48px"
  button-brand-hover:
    backgroundColor: "{colors.brand-deep}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
    height: "48px"
  button-light-hover:
    backgroundColor: "{colors.white}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
  menu-tab:
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "48px"
  swatch-chip:
    rounded: "{rounded.none}"
    size: "12px"
  book-bar:
    backgroundColor: "{colors.paper}"
    padding: "12px 16px"
---

# Design System: Atelier

Scope: this file describes the Atelier template only (`src/templates/atelier/`). The web app serves other templates and the platform site, each with its own look; nothing here applies to them.

## Overview

**Creative North Star: "The Shade Chart"**

Atelier is built like a colour bar's shade system. One saturated brand colour owns whole regions (the hero field, the menu's first shade, the close) instead of appearing as a sprinkled accent; ink and a neutral paper carry everything else, and rose clay is the quiet second ground. The price menu is a literal shade chart: each category has a colour, and the menu's whole field turns to it when chosen.

The voice is fashion-editorial but practical: high-contrast Gloock headlines over condensed Archivo caps for labels and prices, square corners, hairline rules, small square swatch chips as the only state marker. Density is generous (80 to 112px section rhythm) with real content always in view: prices, durations, people, reviews.

Everything is owner content from the shared schema. Colours come from the owner's brand settings (Carmine defaults), the heading face from their font choice, photos in any aspect. The system is defined by how it recomputes legibility from whatever the owner picks, not by fixed values.

**Key Characteristics:**
- Whole-region colour fields, never brand-colour confetti.
- Gloock for every heading (chosen over the first build's Bodoni Moda, whose hairlines thinned out at large sizes and on carmine); Archivo width axis for condensed caps.
- Zero radius everywhere; depth from colour fields and hairlines, not shadows.
- Swatch chips tie categories together across signature services, menu tabs and team specialities. On the ink team ground, a shade within 1.6:1 of ink is lifted 45% toward paper so its chip still reads as filled.
- One button family, one text link.

## Colors

A single saturated brand red on ink and warm-neutral paper, with clay as the soft second ground and a hair-shade list for menu categories.

### Primary
- **Carmine** (`brand`): the owner's primary colour, Carmine by default. Fills the hero, the open mobile menu sheet, the menu's first category, the close section, primary buttons on paper, and text selection.
- **Deep Carmine** (`brand-deep`): hover for brand buttons. Computed as the brand colour mixed 18% toward black.
- **Carmine on Ink** (`brand-on-ink`): brand-coloured text on the ink team section (staff roles). Computed, see below.

### Secondary
- **Rose Clay** (`clay`): the owner's accent colour, rose clay by default. Ground for About and Reviews, and the placeholder fill behind every photo frame.

### Neutral
- **Ink** (`ink`): fixed. Body text on paper, the Team section ground, the default footer ground, the ink button.
- **Paper** (`paper`): fixed. Page ground, header once scrolled past the hero, mobile book bar, text on dark fields.
- **Hairline** (`rule`): ink at 14% for rules on paper. On coloured fields rules are `currentColor` at 20 to 28% so they follow whatever text colour the field computed.

### Menu shades
Category 1 takes the brand colour; categories 2+ cycle `shade-ink`, `shade-copper`, `shade-ash`, `shade-honey`, `shade-chestnut`, `shade-rose`. The same shade is the swatch chip shown beside that category everywhere else on the page.

### Named Rules
**The Computed Text Rule.** No text colour is hard-coded against an owner colour. On any owner-supplied ground (brand, clay, footer, menu shade) text is ink or paper, whichever has more contrast (`--at-on-brand`, `--at-on-clay`, `--at-on-footer`, shade `fg`). Brand-coloured text is the brand nudged toward black or white in 10% steps until it reaches 4.5:1 on its ground (`--at-brand-text` on paper, `--at-brand-on-ink` on ink). With Carmine, brand text on paper stays `#9a1628`.

**The Field Not Fleck Rule.** The brand colour owns whole sections or solid buttons. Small uses (stars, quote marks, fact values, contact icons) only ever use the computed `--at-brand-text`.

## Typography

**Display Font:** Gloock, single weight 400 (fallback Didot, Georgia, serif). Sturdy strokes keep high contrast legible on the brand colour and at 22–26px menu rows.
**Body Font:** Archivo with the `wdth` axis (fallback system sans)

**Character:** A sharp fashion Didone set large and tight, against a sturdy grotesque whose width axis does the work of a second family: 78% condensed caps for labels, 85% for buttons and prices, 118% extended for the text wordmark.

### Hierarchy
- **Display** (400, clamp 2.75 to 6rem, 0.95): hero headline only, balanced wrap.
- **Headline** (400, clamp 2.25 to 4.25rem, 1.0): every section heading (`h2`), balanced wrap.
- **Statement** (400, clamp 1.75 to 3.25rem, 1.12): About statement and lead review, max 24ch.
- **Title** (400, 1.375 to 1.625rem service rows; 1.5 to 2rem names, steps, address): heading face at item level.
- **Body** (400, 1.0625rem, 1.7): paragraphs at 38 to 56ch; secondary copy 0.9375rem.
- **Price** (600, 1.0625 to 1.1875rem, 85% width, tabular): menu prices.
- **Label** (600, 0.75rem, 0.14em, uppercase, 78% width): nav, tabs, durations, hero facts, reviewer names, step numbers.

### Named Rules
**The Owner Face Rule.** Headings read `--at-heading`, never a family directly. Font choice "elegant" is Gloock at 400; "modern" swaps to Archivo at 600, 112% width; "soft" swaps to the platform's shared soft stack. Labels, buttons and body always stay Archivo.

**The Width Axis Rule.** Condensed caps come from Archivo's `wdth` axis, not a separate condensed family or faux scaling.

## Layout

- **Container:** max 1360px, side gutters 16 / 24 / 40px (base / sm / lg). Twelve-column grid at `lg` for split sections (menu 4+8, close 5+6, signature 7+5, visit 4+4+4).
- **Rhythm:** sections pad 80px, 112px from `md`. Heading to content 40px, 56px from `md`. Sticky header 64px; anchored sections offset 64px.
- **Hero:** full-height brand field (phones: `100svh` minus the header; desktop: `100svh` minus 2rem, at least 640px, so the foot row clears the fold under a banner). Desktop: photo fills the right 56%, masked transparent over its left 22% so it melts into the field, and the two-line headline crosses onto it; header sits transparent over it only at the very top. Phone: photo is the top 60svh (min 360px), masked to transparent from 62% down, and the headline block overlaps its foot by 96px; Book is full width. A hairline-topped label row closes the hero: the owner's tagline, the street, and today's hours (worked out in the browser in the salon's time zone).
- **Section order and grounds:** hero (brand), facts (paper), signature services (paper), about (clay), menu (shade), gallery (paper), team (ink), reviews (clay), FAQ, visit (paper), close (brand), footer (owner footer colour, ink by default).
- **Gallery:** phones use 2 columns where every third photo spans both at 4:3 and the rest are 3:4. From 768px it is a 12-column dense grid with row height clamp(40px, 5.4vw, 86px) and a fixed ten-step span pattern (5x7, 7x4, 3x6, 4x6, 5x3, then mirrored) that tiles without holes. Gap 8px, 12px from `md`.
- **Team:** a horizontal scroll-snap rail on phones (cards 78vw, max 340px, scrollbar hidden, overscroll contained); a 2+ column grid from `md`.
- **Menu tabs:** a horizontal scrolling row on phones that keeps the active tab in view; a vertical sticky list beside the price panel from `lg`.
- **Mobile book bar:** below `lg`, a paper bar fixed to the bottom with a "Prices" link and a full-width brand Book button, shown only while the hero, close and footer are out of view; respects the safe-area inset.
- **Photos:** owner photos are any aspect; every frame sets its own aspect (4:5, 3:4, 4:3) and crops with `object-fit: cover` over a clay fill.

## Elevation & Depth

Flat. Depth comes from colour fields changing section to section and from photos melting into the brand field through a gradient mask. The only shadow-like device is the scrolled header's 1px hairline (`0 1px 0` rule colour). The gallery caption sits on an ink gradient (72% to transparent) that appears on hover.

**The Field Is the Surface Rule.** No cards, no drop shadows, no floating panels. A region is separated by changing its ground or by a hairline.

## Shapes

Square everywhere: buttons, inputs, photo frames, swatch chips, the mobile menu sheet, the book bar. Rules are 1px hairlines; the active phone menu tab uses a 2px bottom border. Swatch chips are small squares (8 to 12px) with a 1px `currentColor` ring at 40 to 45%, so a pale shade still shows on paper. The fact separator in the facts band is a small brand square (0.32em).

## Components

### Buttons
One family, three tones chosen by the ground it sits on.
- **Shape:** square (0px), min-height 48px, padding 14px 24px, Archivo 600 caps at 85% width, 0.12em tracking. External links add a 16px up-right arrow and a screen-reader "(opens in a new tab)".
- **Brand:** carmine on paper grounds; hover deepens to `brand-deep`.
- **Light:** paper on brand or dark shade grounds; hover to white.
- **Ink:** ink on light shade grounds; hover turns brand.
- **Press:** scale 0.97 over 160ms. Hover only on fine pointers.

### Text link
Archivo 500 with a 1px `currentColor` underline drawn as a background image; on hover the underline retracts to the right over 320ms. Min-height 44px.

### Menu tabs and swatch chips (signature)
Label-style tabs, each led by a 12px swatch of its category shade. The selected tab is full opacity with a `currentColor` border and its swatch scales to 1.35; others sit at 70%. Choosing a tab turns the whole menu section's background and text to that shade over 520ms in-out, and the rows stagger in (420ms, 35ms apart, 6px rise). Full ARIA tabs keyboard support; `#menu-<category>` opens a category.

### Navigation
Sticky 64px header: brand field (transparent over the hero on desktop at the top) while over the hero, paper with a hairline once past it; colours cross-fade over 260ms. Desktop nav labels underline from the left on hover. Phones open a full-height brand sheet with 2.25rem heading-face links between hairlines, items rising 14px with a 40ms stagger, and a full-width Book button at the foot.

### Word-highlight statement
The About statement rests at 38% of its colour and inks in word by word as it crosses the middle of the viewport, reversing on the way up. Words after a colon or dash light in `--at-brand-text`. Fully inked at rest without JS and under reduced motion.

### Photo frames
Zoom to 1.03 over 700ms on hover (fine pointers only), inside a fixed clipped frame. The signature services image crossfades between services (opacity 480ms, scale 1.04 to 1 over 900ms).

### Inputs
The shared contact form restyled in Atelier's voice: square, white fill, hairline border, 16px text, submit set as the button.

### Motion vocabulary
Easing `cubic-bezier(0.23, 1, 0.32, 1)` for movement, `cubic-bezier(0.77, 0, 0.175, 1)` for the menu shade change. One hero entrance: photo settles from scale 1.06 and 70% brightness over 1400ms; headline, subline and actions rise 0.45em out of a 6px blur over 900ms, 90ms apart from 240ms; the facts row fades in at 620ms. All entrance motion is gated by `prefers-reduced-motion: no-preference`.

## Do's and Don'ts

### Do:
- **Do** read every colour from the `--at-*` variables and compute text colour for any owner-supplied ground.
- **Do** give a new region a whole ground (paper, clay, ink, brand or a shade) rather than a card on a ground.
- **Do** use the label style (0.75rem, 600, 0.14em caps, 78% width) for every small piece of metadata, and tabular figures for prices and counts.
- **Do** carry a category's shade as its swatch chip wherever that category is referenced.
- **Do** frame owner photos with a fixed aspect and a clay fill; never assume their proportions.
- **Do** keep hover effects behind `(hover: hover) and (pointer: fine)` and presses at 0.97.

### Don't:
- **Don't** round any corner.
- **Don't** add drop shadows or elevated cards.
- **Don't** use the raw brand colour as small text; use `--at-brand-text` or `--at-brand-on-ink`.
- **Don't** add template-only content fields; everything comes from the shared site-content schema.
- **Don't** set a heading family directly; use `--at-heading` so the owner's font choice applies.
