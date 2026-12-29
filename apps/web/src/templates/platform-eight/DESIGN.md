---
name: Platform Eight
description: Glam Site Studios' one-page nail studio template, built from contemporary transit wayfinding.
colors:
  ink: "#15181d"
  enamel: "#ffffff"
  concrete: "#e6e9eb"
  main: "#d3231f (owner main colour; first service line, every Book button)"
  signal: "#ffd426 (owner accent colour; arrows on ink, today's hours, the close)"
  lines: "#1b59d4, #0a7a4c, #7b3cc6, #b84a06, #b8236f, #0b6f80, #5b6470"
  footer: "#15181d (owner footer colour)"
typography:
  sign:
    fontFamily: "Overpass, 900 weight, -0.03em"
    use: "h1, h2, h3, names, facts, the wordmark"
  body:
    fontFamily: "Overpass (400-800)"
    use: "everything else"
rounded:
  none: "0px, except line ends and nail markers"
---

# Platform Eight

**North star:** a neighborhood nail studio organized with the clarity and
visual rhythm of a thoughtfully designed transit system.

**Brand story:** Platform Eight is for people with somewhere to be. You know
the price and the time before you sit down, and the set still gets the care it
needs.

## What makes it Platform Eight

1. **The lines.** Each service category is one painted line. It starts at the
   index, bends into a bundle, runs down the page beside the others and peels
   off at its own prices. The first category is the innermost lane, so lines
   never cross.
2. **The nail marker.** Line numbers sit in a shape cut like a painted nail,
   not a circle. The same marker follows a category from the prices to the
   team ("who works this line") and the footer.
3. **The overhead sign.** The headline is white on black, edge to edge, with
   one arrow. The hero photo hangs directly under it with no gap.
4. **One arrow, always meaning "go".** It is the same drawing everywhere:
   booking, moving the gallery, opening an answer. Never an ornament beside a
   heading, apart from the hero's (down, into the page) and the close's.

It borrows from signs, not from any one city's system: no route map, no
station names, no circular route letters, no real operator's marks.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | ink | Name, sections, Book. Phones: a full-screen `<dialog>` with arrows |
| Hero (`hero`) | ink, then enamel | Sign, photo under it, line, Book, prices, today's hours |
| Services (`services`) | enamel | Index, bundle, every category and price; a booking arrow per service |
| Work (`gallery`) | ink | Same-height photos on one line, a stop at each |
| About (`about`) | concrete | Photo half, story half, facts |
| Team (`team`) | enamel | Name, role, bio, and the lines each person works |
| Reviews (`reviews`) | concrete | First one large |
| FAQs (`faqs`) | enamel | Native `<details>`; the arrow turns down |
| Visit (`visit` + `contact`) | ink | Address in signal, week's hours with today lit, map, form |
| Close (`booking`) | signal | One arrow, one button |
| Footer | footer | All the lines run the full width, then practical links |

Sections switched off, or with nothing in them, are not rendered. With one
category there is no index or bundle, only its line.

## Line geometry

A stroke is 12 units and a bend is a 46-unit square with a 45° cut (`Bend` in
`ServiceLines.tsx`). Everything scales from `--stroke` (6px on phones, 12px
from `lg`). Lanes are `--pitch` apart; pitch and stroke both narrow as categories are
added, so the bundle never grows past 60px on phones or 144px on desktop.

## Colour rules

- Colour tells categories apart. Don't use line colours for anything else.
- The first line takes the owner's main colour; fixed colours too close to it
  are skipped (`lineColors`). If the main colour can't be seen on white, the
  first line is ink.
- Text on any owner colour is ink or white, whichever reads better.
- If the accent can't be read on ink, arrows and the address there are white.
- **Brand font:** "elegant" keeps Overpass for signs, "modern" uses Inter,
  "soft" the rounded face. Body text stays Overpass.

## Booking

Every service has its own arrow. On Glam Site booking it opens the booking
page with that service chosen (`?service=`); with an outside link it opens the
link. Services that can't be booked online, and studios without online
booking, show no arrow.

## Motion

A line paints itself across as its category arrives (scroll-driven CSS, no
JavaScript). Arrows move 4px on hover. Text never waits for either. All of it
is off with reduced motion.

## Responsive

- Phones: sign, photo, Book. The index is a list with "from" prices; the
  bundle then comes in from the right edge and runs down the left margin.
  Photos sit above each category's prices.
- `sm`: the hero arrow appears.
- `lg`: the index starts the lines, photos sit left of the bundle, prices right.

## Do

- Use sharp, evenly lit photos with a hand or foot clearly in frame.
- Keep category names short; the index allows two lines.

## Don't

- Don't put services in cards or behind tabs.
- Don't add trains, tickets, turnstiles, maps or station tiles.
- Don't put a stock face beside a review. The demo's team portraits are sample photos and say so; a real site shows only the owner's own photos, or none.
