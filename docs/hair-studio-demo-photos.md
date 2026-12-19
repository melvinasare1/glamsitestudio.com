# Hair Studio demo photos

The Hair Studio demo (`hairStudioDemo()` in `packages/shared/src/demo.ts`) needs, for each of the
five wigs, **one portrait** (the figure standing on the ring) and **one turnaround sheet** (8 views
that become the 360° spin). They are AI-generated pictures of fictional women.

The current set was made on 18 Dec 2026 with **FLUX 3.1 (`bfl/flux-3.1-image`) on Vercel AI
Gateway**, at about $0.03 an image ($0.39 for all 13). Portraits are 1024×1536, sheets 1536×1024,
add-ons 1024×1024. The originals are kept outside the repo (project files,
`hair-studio-demo/source/`) with these names:

| Wig | Portrait | Turnaround sheet |
| --- | --- | --- |
| Sleek bob | `bob-portrait` | `bob-sheet` |
| Long body wave | `long-wave-portrait` | `long-wave-sheet` |
| Honey pixie | `pixie-portrait` | `pixie-sheet` |
| Kinky afro | `afro-portrait` | `afro-sheet` |
| Knotless braids | `braids-portrait` | `braids-sheet` |
| Add-ons | `scarf`, `shampoo`, `lace-tint` | |

Then `apps/web/scripts/prepare-look-photos.py` cuts the people out (rembg's BiRefNet models, any
OS), slices each sheet into 8 frames, lines them up, and writes the files the demo uses:

```sh
pip install "rembg[cpu]" pillow     # once; the models download on first run (~1 GB)
cd apps/web
python scripts/prepare-look-photos.py portrait <src>/bob-portrait.jpg public/templates/hair-studio/bob/look.webp
python scripts/prepare-look-photos.py sheet    <src>/bob-sheet.jpg    public/templates/hair-studio/bob
python scripts/prepare-look-photos.py object   <src>/scarf.jpg        public/templates/hair-studio/scarf.webp
```

A separate image call can't keep the same face, so the portrait and the sheet show slightly
different women. Each sheet is consistent within itself.

## 1. Portrait (one per wig)

> Photorealistic e-commerce beauty photo of a fictional **[woman]**, full figure from head to
> mid-thigh, standing facing the camera, 3:4 portrait, centred, eye-level camera, 85mm lens, soft
> diffused front light, plain warm ivory seamless studio backdrop (#efe9e1), fitted camel-coloured
> crew-neck top and dark trousers, calm confident expression, natural makeup, no jewellery, no text.
> She is wearing **[wig]**. Sharp focus on the hair texture.

| Wig | Woman | Wig description |
| --- | --- | --- |
| bob | Black British woman, late 20s | sleek, glossy, jaw-length black blunt-cut bob with a centre part |
| long-wave | Mixed-race woman, 30s | 24-inch dark-brown long body waves |
| pixie | Black woman, 40s | honey-blonde textured pixie with a side-swept fringe |
| afro | Dark-skinned woman, 20s | full, rounded 4C kinky afro |
| braids | Black woman, 30s | waist-length dark knotless braids |

## 2. Turnaround sheet (one per wig)

This wording keeps the views in turntable order with FLUX 3.1; looser wording ("front, three-quarter,
profile…") came back out of order.

> Photorealistic 360-degree turntable reference sheet of one fictional **[woman]** wearing
> **[wig]** and a fitted camel-coloured crew-neck top. Soft diffused studio light, plain warm ivory
> seamless backdrop (#efe9e1). 8 panels in a 4 by 2 grid, same size and scale, head and shoulders.
> The camera stays fixed while she rotates on a turntable in exact 45 degree steps. Panel 1 (top
> left): facing the camera. Panel 2: turned 45 degrees, face toward the right of the frame. Panel 3:
> exact side profile facing right. Panel 4 (top right): turned 135 degrees, we see mostly the back of
> her head, only her ear and cheek edge visible, face hidden. Panel 5 (bottom left): seen from
> directly behind, only the back of the hair and shoulders, no face. Panel 6: turned 225 degrees,
> mostly back of head, face hidden, cheek edge on the left. Panel 7: exact side profile facing left.
> Panel 8 (bottom right): turned 315 degrees, three-quarter view, face toward the left of the frame.
> Same woman, identical wig in every panel. No text, no labels, no grid lines.

If the views come out of order, or she changes between views, generate it again (about $0.03).
It's fine if the views touch; the script cuts the sheet into its
4×2 grid.

**Why camel, not ivory:** the cut-out separates her from the backdrop by colour. An ivory top on the
ivory backdrop disappears from behind (the back view loses her shoulders), so the top must contrast
with the backdrop. Keep the same top in the portrait and the sheet so the ring and the spin match.

## 3. Add-on stills

> Photorealistic product photo, centred, soft diffused light, plain warm ivory seamless backdrop
> (#efe9e1), square crop, no text, no logos or brand names: **[product]**.

| File | Product |
| --- | --- |
| `scarf` | a folded champagne silk hair scarf |
| `shampoo` | an amber glass shampoo bottle with a pump |
| `lace-tint` | a slim frosted spray bottle |
