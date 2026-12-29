---
name: Sundown Club
description: Glam Site Studios' one-page nail salon and nail art studio template, with the visual charm of a 1960s Palm Springs swim club.
colors:
  pool: "#2fa9d6 (owner main colour)"
  on-pool: "#14254a or #fffaf0, whichever contrasts more"
  sun: "#ffc93c (owner accent colour)"
  on-sun: "#14254a or #fffaf0, whichever contrasts more"
  persimmon: "#ee5a2f"
  on-persimmon: "#14254a"
  navy: "#14254a"
  chalk: "#fffaf0"
  grout: "pool mixed 30% toward white (or navy on a dark pool)"
  footer: "#14254a (owner footer colour)"
  on-footer: "navy or chalk by contrast"
  footer-mark: "sun when it reads 3:1 on the footer, otherwise on-footer"
typography:
  sign:
    fontFamily: "Bowlby One, Arial Black, sans-serif"
    use: "h1, h2, board names, prices, plates, depth markers, the open sign"
    h1: "clamp(3rem, 1.4rem + 6.4vw, 7rem), line-height 0.92"
    h2: "clamp(2.5rem, 1.6rem + 3.6vw, 5.25rem), line-height 0.98"
  script:
    fontFamily: "Yellowtail, Brush Script MT, cursive"
    use: "wordmark (header 2rem, footer up to 5.5rem) and the hero's 'This way to…' only"
  body:
    fontFamily: "Outfit (300–800)"
    use: "everything else; 1.0625–1.3125rem copy, 700 for service names and buttons"
  kicker:
    fontFamily: "Outfit"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.14em"
    textTransform: uppercase
    shape: "pill plate on a solid ground"
---

# Sundown Club

**North star:** a modern nail studio with the visual charm of a 1960s Palm
Springs swim club.

**Brand story:** Sundown Club is the neighborhood nail studio you'd find
across the road from an old desert motel: sunny, polished and a little cheeky.
Membership is free, the menu is easy to read, and someone will happily paint
a tiny swimming pool on your ring finger.

## What makes it Sundown Club

1. **Resort signage, not a magazine.** The page is a run of full-width color
   bands, each with an oversized headline set in a heavy display face. Small
   pill "kickers" above each heading act like resort wayfinding plates.
2. **Three shapes, used everywhere.** The striped cabana awning with a
   scalloped hem (top of the hero), the square pool tile (the club menu's
   ground, the waterline under the hero photo, the contact panel's frame), and
   the sun disc (behind the hero photo and story photo, and setting into the
   horizon in the close).
3. **The club menu.** Every service category is its own snack-bar board on the
   pool tiles: numbered ("No. 01"), headed in turn in sun, persimmon and navy,
   with a round "porthole" photo when one of its services has one. Services run
   a dotted leader to the price; duration and description sit underneath. All
   boards are always visible (no tabs); round chips at the top jump to a board.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | chalk | Script wordmark, section links, sun Book plate; phones get a full-screen pool-tile menu of plates |
| Hero (`hero`) | sun | Awning, tagline plate, h1, subheadline, Book (navy) + "See the menu"; photo in a tall arch with persimmon sun and waterline; **Directory** of plates (menu, work, crew, find us) with live detail (counts, first names, today's hours) |
| Club menu (`services`) | pool tiles | Boards as above, then Book + "Not sure what to book? Ask us" |
| About (`about`) | chalk | Heading, story (first paragraph larger), square photo with a sun disc; facts as **pool depth markers** (tiled squares) |
| Our work (`gallery`) | chalk | Up to 12 **postcards**: white-bordered prints, tilted ±1.8°, caption in the bottom margin. Sideways swipe on phones, loose grid from md |
| Crew (`team`) | chalk | Round portraits, or initials on a sun/persimmon/pool disc when there's no photo; name, role, bio, up to 3 services |
| Guest reviews (`reviews`) | sun | Postcard backs: message, perforated pool-blue stamp (star rating or a small sun), name and source on address lines |
| Questions (`faqs`) | chalk | Numbered rules board of native `<details>` |
| Visit (`visit` + `contact`) | chalk | Lit "Open today" sign, street in the sign face, directions, call/email/WhatsApp, socials, week's hours, map; message form inside a pool-tile frame |
| Close (`booking`) | persimmon | Big headline, Book, "Open every day on …" line; a sun disc sinks into navy horizon stripes |
| Footer | footer colour | Big sun-yellow script name, Book, Visit / Hours / On the menu / Small print |

Sections hidden by the owner, or with nothing to show, are left out entirely,
along with their nav link and directory plate.

## Owner colours and fonts

- **Main colour → pool.** The tiled menu band, the crew's third disc, the
  stamps and kickers. Text on it is navy or white by contrast; grout lines go
  lighter on a light pool and darker on a dark one.
- **Accent → sun.** The hero ground, the reviews ground, every Book plate.
  Text is navy or white by contrast.
- **Footer colour** sets the footer; the script name uses the sun when it reads
  at 3:1 there.
- Persimmon, navy and chalk are fixed: they're the swim club's paint.
- **Font style:** "elegant" (the default) keeps Bowlby One; "modern" sets
  headlines in Outfit 800; "soft" in the shared rounded stack. The motel script
  wordmark stays either way.

## Interaction

- Buttons and plates have a hard navy drop shadow and lift 2px on hover, press
  down on click. Plate arrows nudge down on hover (they point down the page).
- Postcards straighten and lift on hover.
- The header gains a navy rule once the page scrolls.
- "Open today" and the directory's hours line are worked out in the browser in
  the studio's time zone; before that they show the street (directory) or
  nothing (sign).
- `prefers-reduced-motion`: transitions off, smooth scrolling off, cards keep
  their tilt without moving.

## Responsive

- Phones: hero copy, then the arch photo, then directory plates stacked; menu
  boards in one column; postcards swipe sideways with scroll snap (the list is
  focusable for keyboard scrolling); review postcards stack; facts in a 2×2.
- md: menu boards in two columns, postcards as a 3-column grid.
- lg: hero 7/5 split, directory in one row, postcards 4 across, map sticky.

## Do

- Keep every decorative shape `aria-hidden` and purely CSS.
- Keep prices in the sign face with tabular figures and "From" when the data
  says so.
- Keep demo facts and reviews labeled as samples (`SampleNote`).
- The demo's team portraits are sample photos and say so; a real site shows only the owner's own photos, or initials.

## Don't

- Don't add template-only content fields; kickers and "This way to…" are fixed
  copy (see `docs/follow-ups.md`).
- Don't add a gallery viewer, carousel autoplay or a marquee.
- Don't use the script for anything longer than a name.
- Don't drift into beige, soft gradients, gold or editorial grids: this is a
  resort sign, not a magazine or a spa.

## Differences from the nearest templates

- **Lido** (also mid-century and yellow): Lido is a quiet café shopfront in
  cream and plum with a soft serif, a painted script sign and one slim tile
  riser. Sundown Club is loud resort signage: multiple full-bleed color bands,
  a heavy grotesque display face, pool tiles as a whole section's ground, a
  wayfinding directory in the hero, menu boards instead of a café list, and
  postcards instead of a swipe gallery with a viewer.
- **Curl Assembly**: a magazine (nameplate, departments, field guide on
  newsprint). Sundown Club has no editorial devices at all.
- **Exhibit / Atelier**: gallery labels and editorial campaign layouts; Sundown
  Club uses neither.
