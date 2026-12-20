---
name: Curl Assembly
description: Glam Site Studios' one-page curl and textured-hair salon template, laid out like an issue of a city culture magazine.
colors:
  spot: "#f2462e"
  on-spot: "#141414"
  spot-text: "#f2462e (or ink when the spot is under 3:1 on paper)"
  spot-on-ink: "#f2462e (or paper when the spot is under 3:1 on ink)"
  sky: "#9fd6f2"
  on-sky: "#141414"
  ink: "#141414"
  paper: "#f1f0ea"
  rule: "color-mix(in srgb, currentColor 18%, transparent)"
  quiet: "color-mix(in srgb, currentColor 74%, transparent)"
  footer: "#141414"
  on-footer: "#f1f0ea"
typography:
  nameplate:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "max(3rem, min((min(100vw, 1440px) - 2 * gutter) / (name length * 0.445), 16rem))"
    fontWeight: 900
    lineHeight: 0.8
    textTransform: uppercase
  cover-line:
    fontFamily: "Big Shoulders Display"
    fontSize: "clamp(2.75rem, 1.9rem + 3.2vw, 5rem)"
    fontWeight: 800
    lineHeight: 0.92
  department-head:
    fontFamily: "Big Shoulders Display"
    fontSize: "clamp(2.75rem, 1.6rem + 4.4vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    textTransform: uppercase
  back-page:
    fontFamily: "Big Shoulders Display"
    fontSize: "clamp(3.5rem, 1.6rem + 8vw, 10rem)"
    fontWeight: 900
    lineHeight: 0.85
    textTransform: uppercase
  entry:
    fontFamily: "Big Shoulders Display"
    fontSize: "1.5rem → 1.75rem"
    fontWeight: 700
    fontFeature: "tabular-nums (prices)"
  kicker:
    fontFamily: "Big Shoulders Display"
    fontSize: "0.9375rem"
    fontWeight: 800
    letterSpacing: "0.12em"
    textTransform: uppercase
  pull-quote:
    fontFamily: "Newsreader"
    fontStyle: italic
    fontSize: "clamp(1.75rem, 1.3rem + 1.6vw, 2.625rem)"
    fontWeight: 500
    lineHeight: 1.12
  deck:
    fontFamily: "Newsreader"
    fontStyle: italic
    fontSize: "1.25rem → 1.375rem"
    lineHeight: 1.45
  body:
    fontFamily: "Newsreader"
    fontSize: "1.1875rem → 1.25rem"
    lineHeight: 1.6
  caption:
    fontFamily: "Newsreader"
    fontStyle: italic
    fontSize: "1rem"
---

# Design System: Curl Assembly

Scope: `src/templates/curl-assembly` only.

## Overview

**North star:** a neighbourhood curl studio presented like a lively Chicago
culture magazine.

The page is one issue. The cover sets the salon's name as a nameplate across
the full measure, the cover photo sits on an offset spot-colour plate, and the
cover lines (headline, deck, Book button) sit beside an "In this issue"
contents that doubles as the page's navigation. Every section after the cover
is a **department** with a kicker, a page number ("No. 03") and a double rule,
and the header's **running head** names the department being read.

Brand story for the demo: Curl Assembly is a fictional four-chair curl, coil
and wave salon on Milwaukee Avenue in Logan Square, for anyone who has ever
left a salon with hair that didn't look like theirs.

Nearest neighbour is **Atelier** (editorial, one bold colour, curl-friendly).
Curl Assembly differs in:

- **Composition:** a magazine issue (nameplate cover, contents, numbered
  departments, running head, back page, colophon) instead of a campaign
  opening and shade-chart menu.
- **Typography:** Big Shoulders Display (a condensed grotesque drawn for the
  City of Chicago) for headline ink, Newsreader for reading copy, with drop
  caps, pull quotes and italic decks. Atelier is Gloock + Archivo.
- **Material:** newsprint paper, black ink, one spot ink and one tint plate;
  square corners, hard ink shadows, double rules, a faint print-dot texture.
  No rounded cards, gradients or beige.
- **Prices:** a field guide with every category on one scroll and a sticky
  index, not tabs (Atelier) or a room sheet (Exhibit) or a café board (Lido).
- **Photography:** magazine spreads with three rotating layouts and grouped
  numbered captions, not gallery wall labels (Exhibit) or a swipe rail (Lido).

## Colors

- **Spot** (owner main colour, default warm red `#f2462e`): the Book button,
  contents numbers, drop cap, pull-quote marks, outlined chapter numbers,
  photo numbers, link underlines, today in the hours, and the whole back page.
  Text on spot is ink or paper by contrast.
- **Spot text** is the spot only where it reads 3:1 on paper; otherwise ink.
  It is used only for large or decorative marks, never for small body text.
  On the ink photo feature, `--ca-spot-on-ink` does the same check against ink.
- **Sky** (owner accent, default Chicago-flag blue `#9fd6f2`): the Q&A tint
  plate and the contact form's sent message.
- **Ink** `#141414` and **paper** `#f1f0ea` carry everything else. The photo
  feature is the one ink spread.
- **Footer** is the owner's footer colour (ink by default); its Book button is
  paper on a dark footer and spot on a light one.

## Typography

Two families, both self-hosted (`src/fonts/`):

- Big Shoulders Display 500–900: nameplate, cover lines, department heads,
  category names, service names, prices, kickers and buttons.
- Newsreader 400–700 + italic: body copy, decks, intros, captions, letters,
  answers.

Brand font setting: "elegant" (default) is the template voice above.
"modern" keeps Big Shoulders but sets reading copy in the system sans.
"soft" swaps headlines to the shared rounded stack.

## Layout

- Container 1440px, gutters 20 / 32 / 48px.
- The cover: folio line, double rule, nameplate, double rule, then a
  5 / 7 column split (cover lines left, photo right on wide screens; photo
  first on phones).
- Departments open with `DepartmentHead`: kicker + "No. NN", double rule,
  heading.
- Page numbers are counted from the sections actually shown (the cover is
  01), so hiding a section renumbers the issue with no gaps.

## Components

### Button
Square, display caps, 3.25rem tall, 4px hard ink shadow that lifts on hover
and presses on click. Tones: `spot` (booking), `ink` / `paper` on the spot
ground. The header uses a flat spot button.

### Header and running head
Sticky, paper, 1px ink rule. Name left; on md+ the running head ("No. 04 ·
The field guide") follows the department crossing the upper third of the
screen. On lg the main sections link inline (reviews and FAQs are left out to
keep one line); below lg a "Contents" button opens a full-screen contents
sheet listing every department with its number. The sheet traps focus,
closes on Escape and locks page scroll.

### Cover
Nameplate sized from the name's length (6 to 28 characters counted) so it
fills the measure; longer names wrap between words. The cover photo uses the
owner's phone photo below 640px when there is one.

### Editor's letter (about)
Owner's heading, the first sentence of the story pulled out large when it is
24–150 characters, a drop cap, two text columns on lg, the about photo, and
the key facts as an "In brief" box (labelled "Sample facts" when they are the
demo's).

### Photo feature (gallery)
Spreads cycle through three layouts (tall + two landscapes, three staggered
portraits, detail + big close crop). A short last spread gets a layout for its
count. Every photo carries a small spot number; the spread's captions are set
together ("1 Big, loose 3C curls. 2 …"). Captions are the alt text.

### Field guide (services)
Every category shown, numbered with outlined spot numerals. Each service:
name, dotted leader, price (tabular, "From $" when the service says so,
"Free" at $0, "Price on consultation" when unpriced), description and
duration. The first service photo in a category becomes the chapter's plate
on md+. Wide screens get a sticky index with the current chapter marked;
phones get a sticky sideways strip under the header that scrolls the current
chapter into view. Category anchors are `#menu-<category id>`.

### Contributors (team)
Portraits alternate two crops and a staggered top margin on lg. Name, role
with a spot square, bio, "Book for" with up to three of the services they do. The demo
says "Sample team: fictional people, stock photos".

### Letters (reviews)
First review large as a pull quote, the rest in newspaper columns. Stars only
when the client gave them, with a text equivalent. Demo reviews are labelled.

### Q&A (FAQs)
On the sky plate. Native `<details>`, large "Q" and "A", plus turns to a
cross.

### Listings (visit and contact)
Three boxed columns: Where (street large, directions, Get directions), When
(week with today marked), Reach us (call, email, WhatsApp, socials). The map
is greyscale in an ink frame. The contact form sits below as "Write to us".

### Back page (booking)
The spot ground, the booking heading huge, body, Book button (or a Call
button when online booking is off), WhatsApp link, "Open Tuesday to
Saturday".

### Colophon (footer)
Name as a small nameplate, Book button, colophon line, contents with
numbers, field guide categories, address/hours/contact, small print
(policies), legal links.

## Motion

Small and functional only: button lift and press, nav underline, contents
sheet fade, FAQ plus rotation, a 2.5% photo zoom on hover, smooth in-page
scrolling. All of it is switched off under `prefers-reduced-motion`. Nothing
delays content or booking.

## Do and don't

- Do keep one spot ink and one tint plate. Never add a third colour.
- Do keep corners square and shadows hard. No blur shadows, no rounded cards.
- Do keep numbers honest: page numbers come from shown sections, chapter
  numbers from categories.
- Don't put gallery-style labels under each photo; captions are grouped.
- Don't put text over photos; the owner's photos can be anything.
- Don't invent claims in fixed template copy. Template copy is limited to
  department names, "In this issue", "In brief", "Book for", "Where",
  "When", "Reach us" and similar labels.
