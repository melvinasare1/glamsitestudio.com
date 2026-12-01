# 3D try-on asset spec

For the retail add-on's 3D wig try-on viewer (`apps/web/src/components/try-on/`). Read this before
producing a base head/bust model or a wig model for the viewer.

## Where 3D is used

The Salon shop's "Try it on" button and Hair Studio's optional "View in 3D" button. Hair Studio's
ring itself shows each wig's product photo (a person wearing it), not 3D, because realistic people
and hair need a 3D artist per wig. Only build a 3D model to this spec for wigs worth that cost.

## Shared convention

Every model shares one coordinate frame so a wig loads and attaches with zero per-product offset:

- **Units:** 1 unit = 1 meter.
- **Up axis:** +Y. **Forward:** +Z.
- **Origin:** base of the neck.
- **Scalp attach point:** `(0, 2, 0)` in the base head's own space — see
  `apps/web/src/components/try-on/constants.ts`'s `SCALP_ATTACH_POINT`. A wig GLB must be authored
  so its *own* local origin `(0, 0, 0)` sits at this same point relative to its hair geometry — i.e.
  model the wig as if it were sitting on a head whose scalp is at the wig file's own origin. The
  viewer then just places the wig's root at the head's scalp point and they line up.

## Base head/bust model

- Neutral pose, head + neck + shoulders (nothing below).
- Head height ≈ 22cm in the real world, scaled to the unit convention above.
- Triangle budget: under 30k tris.
- PBR materials (albedo/normal/roughness), no baked lighting.
- Export as a compressed GLB (Draco or meshopt).
- File: `apps/web/public/models/base-head/head.glb`.

## Wig models

- Same scale/origin/orientation convention as the head (this is what makes attachment work —
  validated in Stage B with two placeholder wigs before any real asset is built this way).
- Card-based or textured-mesh hair recommended over strand-based geometry — much cheaper to render
  in a browser.
- Triangle budget: under 15k tris per wig.
- Compressed GLB export, plus a thumbnail image for the product catalog.
- Files: `apps/web/public/models/wigs/<slug>/{wig.glb,thumbnail.webp}`.

## Where real assets live later

The files above are placeholders checked into the web app's `public/` folder only to prove the
viewer/attachment pipeline. Once products are real per-business catalog items (see the retail add-on
plan), their models move to Supabase Storage (a new bucket, e.g. `product-models`) since they're
per-tenant content, not static app assets — but every constraint in this doc (scale, origin,
orientation, compression) still applies there.

## Current placeholder assets

Generated procedurally (no external download, so no licensing question) by
`apps/web/scripts/generate-placeholder-models.mjs` — primitive geometry (spheres/cylinders/cones)
standing in for a head and two wig styles ("bob", "long-wave"), purely to exercise the loading,
rendering, and attachment code. Re-run that script to regenerate them. These are **not** representative
of final visual quality — they only prove the pipeline works.

When sourcing real placeholder or reference models from the web instead, verify the license before
using them (CC0 or similarly permissive) — e.g. Khronos's `glTF-Sample-Assets` repository for sample
GLB models, or Sketchfab filtered to CC0 downloads. Record the source and license here once chosen.
