---
name: Take One
description: Glam Site Studios' one-page hair salon template, built from an independent film studio's visual language.
colors:
  lamp: "#ff9fb2 (owner main colour)"
  on-lamp: "room or set, whichever contrasts more"
  lamp-in-room: "lamp, or set when the lamp is under 3:1 on room"
  paper: "#b3ccb0 (owner accent colour)"
  on-paper: "room or set by contrast"
  room: "#0d1d1a"
  curtain: "#17302b"
  set: "#f3f5f1"
  footer: "#0d1d1a (owner footer colour)"
typography:
  title:
    fontFamily: "Anybody, 125% width, 620 weight"
    use: "h1, h2, h3, names, the wordmark"
  billing:
    fontFamily: "Anybody, 50% width, 420 weight, uppercase"
    use: "the footer's billing block only"
  body:
    fontFamily: "Hanken Grotesk (300-800)"
    use: "everything else"
rounded:
  none: "0px"
---

# Take One

**North star:** an independent film studio's visual language, reimagined as a
modern hair salon website.

**Brand story:** Take One is the salon where you bring the character and they
find the light. It's a conversation first, then a cut, and you're part of the
whole thing.

## What makes it Take One

1. **Scenes and hard cuts.** The page alternates between a dark screening room
   and a bright set (white, or a sheet of backdrop paper in the owner's
   accent). No fades or curves between sections.
2. **The title card.** The hero is one edge-to-edge widescreen frame (2.39:1)
   and the headline is centered across its lower edge, part on the picture,
   part on the black. Titles open out from a squeezed width as they arrive,
   like an anamorphic picture being unsqueezed.
3. **The contact sheet.** The gallery is a strip of small frames beside one
   large monitor. Picking a frame rings it in grease pencil and puts it on the
   monitor. There is no lightbox.
4. **One typeface, two lenses.** Anybody stretched wide for title cards and
   squeezed tall for the poster-style billing block in the footer.

## Page order

| Section | Ground | Notes |
| --- | --- | --- |
| Header | room | Wide wordmark, links, Book. Bottom edge is a timeline: progress line, current scene lit. Phones get a scene list |
| Hero (`hero`) | room | Widescreen frame, title card, line, Book, prices, tagline and today's hours |
| About (`about`) | paper | Split screen: portrait one half, story the other. Facts strip on room |
| Work (`gallery`) | room | Contact sheet and monitor |
| Services (`services`) | set | Call sheet: every category on the page, name, time, price; sticky category bar |
| Team (`team`) | room | Opening credits: roles right, names left. A photo shows only when there is one |
| Reviews (`reviews`) | paper | Subtitled stills, text only, so no face is taken for the reviewer |
| FAQs (`faqs`) | set | Native `<details>` |
| Visit (`visit` + `contact`) | room | Hours as showtimes, address, map, message form on set |
| Close (`booking`) | lamp | One title card, one button |
| Footer | footer | Name, billing block of real staff names and roles, practical columns |

Sections switched off, or with nothing in them, are not rendered.

## Rules

- **Sluglines** ("Int. The salon — Day") sit above section headings. They are
  fixed template copy, plus the salon's own street in the visit scene.
- **Viewfinder corners** go on the hero, the monitor, the message form and the
  close. Nowhere else.
- **Grain** is a still SVG layer over dark frames, never animated.
- **Lamp colour** is for titles in the dark, Book buttons, today's hours and
  the close. If it can't be read on the room, titles go white and buttons get
  an outline.
- **Brand font:** "elegant" keeps Anybody, "modern" sets titles in Hanken
  Grotesk, "soft" in the rounded face.

## Motion

Titles unsqueeze (`scaleX`, scroll-driven, no JavaScript), the pencil ring
draws itself, buttons pull focus on hover. Text is readable at every point of
the motion and nothing waits for it. All of it is off with reduced motion;
only the timeline's progress line still follows the scroll.

## Responsive

- Phones: tall hero frame, two-line title, monitor above a sideways strip,
  prices beside names with time below, credits centered, hours as a list.
- `md`: widescreen hero, three-column price rows, two-sided credits.
- `lg`: split screen, contact sheet beside a sticky monitor, seven-day
  showtimes, full navigation.

## Do

- Use directional light and varied textures; let the hair be the subject.
- Keep photos square-cornered and full in their frame.

## Don't

- Don't add clapperboards, film reels, sprocket holes, red carpets, stars,
  countdown leaders or a "REC" light.
- Don't put a stock face beside a review. The demo's team portraits are sample photos and say so; a real site shows only the owner's own photos, or none.
- Don't add numbers to scenes, or a second accent colour.
