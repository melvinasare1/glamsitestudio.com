---
name: Side B
description: Glam Site Studios' one-page hair salon template, a neighborhood salon imagined as a late-night listening room.
colors:
  ink: "#170c1b"
  plum: "#43163f (owner main colour)"
  on-plum: "#170c1b or #f4e8d4, whichever contrasts more"
  cream: "#f4e8d4"
  lit: "#8df5a6 (owner accent colour)"
  on-lit: "ink or cream by contrast"
  lit-on-ink: "lit when it reads 3:1 on ink, otherwise cream"
  lamp: "#ff9a4d (only ever as light: gradients, never a solid)"
  footer: "#170c1b (owner footer colour)"
typography:
  display:
    fontFamily: "Anybody (width axis 50–150%, weight 560)"
    use: "wordmark, headings, set names, openers, team names, street"
    h1: "clamp(3rem, 1.3rem + 6.2vw, 6.75rem), line-height 0.92, capped by the headline's widest word"
    h2: "clamp(2.25rem, 1.5rem + 3.1vw, 4.5rem), line-height 0.96"
  body:
    fontFamily: "Hanken Grotesk (300–800)"
    use: "everything else, including service rows and prices"
---

# Side B

**North star:** a neighborhood hair salon imagined as a late-night listening
room, where every appointment has its own rhythm.

**Brand story:** Side A is the hit everyone knows; Side B is the one you keep
coming back to. A small room, a good stereo, the lights low, and someone who
listens before picking up the scissors.

## What makes it Side B

1. **Light, not decoration.** Photos are lit like a performance. The hero
   photo has no frame: masks let its edges fall into the ink. A lamp glows
   behind the story photo and washes the reviews. A follow spot hits the
   curtain at the close.
2. **Type with a beat.** `Rhythm` sets each word of the hero and closing
   headline at its own width: up to 3 letters narrow (62%), then longer words
   alternate wide (140%) and regular (98%). It is one rule for any owner's
   words; the text stays one plain sentence for screen readers.
3. **The set list and its selector.** Every category is a set, its first
   service the larger opener. On desktop an amplifier's input selector stays
   beside the list and turns to the set you are reading; its labels are links.
   On phones it becomes a tuner strip with a needle. No price is ever hidden.
4. **The deck.** After the hero, navigation docks to the bottom of the screen
   like a player's transport bar: where you are, how much has played, the
   sections and Book, all within thumb's reach.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | over the hero | Name or logo, section links (phones: Menu); scrolls away |
| Hero (`hero`) | ink | Unframed photo, tagline, h1, Book, "Services & prices", today's hours with a power lamp |
| Set list (`services`) | cream | Selector + sets; one photo per set when a service has one |
| Work (`gallery`) | ink | Up to 9 photos in groups of three, sides alternating |
| Story (`about`) | plum | Photo off the left edge, lamp glow, facts as a line of big type |
| Team (`team`) | plum | Names as billing, alternating widths; photo only if there is one |
| Reviews (`reviews`) | plum with lamplight | First quote large, up to four more beside it |
| Questions (`faqs`) | cream | Native `<details>` with a two-way switch |
| Visit (`visit` + `contact`) | cream | Street, contact, hours, map, message form |
| Close (`booking`) | curtain | Follow spot, headline, Book (or Call when there is no online booking) |
| Footer | footer colour | Name, contact, links, policies; room left under it for the deck |

Sections that are switched off or empty are left out, along with their links.

## Owner colours and fonts

- **Main colour → plum**: story, team, reviews, curtain. Text flips between
  cream and ink by contrast, and a light colour gets a light curtain.
- **Accent → lit**: only things that are switched on (Book, needle, pointer,
  lamps, progress). On cream it is only ever a ground, never text.
- **Font style:** "elegant" (the default) keeps Anybody; "modern" uses Hanken
  Grotesk 700; "soft" the shared rounded stack.

## Interaction and motion

- Hero light comes up once (1.5s, brightness only; words and Book are there
  from first paint).
- Gallery photos come up to full light as they reach the middle of the screen,
  with CSS scroll timelines; browsers without them show photos fully lit.
- On desktop the large photo in each group holds while the two beside it pass.
- The knob turns with a slight overshoot. Book keys press in.
- The phone menu is a native `<dialog>`: focus, Escape and inert background
  come from the browser. The hidden deck can't be focused.
- `prefers-reduced-motion` turns all of it off. Nothing makes sound.

## Do

- Keep prices, questions and hours on cream.
- Keep the accent for live controls and states.
- Keep demo facts and reviews labeled as samples (`SampleNote`).

## Don't

- Don't add sound waves, neon, vinyl graphics or audio.
- Don't use the lamp colour as a solid, or behind small secondary text.
- Don't hide services behind tabs, or add template-only content fields.
- Don't run every section dark: cream has to come back between dark rooms.

## Differences from the nearest templates

- **Atelier** (also portrait-led and dark red): an editorial campaign in a
  serif, prices in tabs. Side B is unframed light on ink, a variable-width
  grotesque, every price on one scroll and navigation at the bottom.
- **Exhibit**: hung works, labels and rooms on a white wall. Side B has no
  labels, frames or wall, and its gallery is staged in the dark.
- **Luxe** (also dark bands): centered serif, gold, card rails. Side B uses
  none of them.
- **Curl Assembly / Sundown Club / Lido**: magazine, resort signage and café
  shopfront. Side B shares no motif, typeface or menu pattern with them.
