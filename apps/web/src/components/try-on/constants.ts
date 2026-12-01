// Shared attachment convention between the base head and every wig GLB.
// Must match the ScalpPoint node baked into base-head/head.glb by
// scripts/generate-placeholder-models.mjs — a real asset pipeline should
// read this from the head's own GLTF node instead of a hardcoded constant.
export const SCALP_ATTACH_POINT: [number, number, number] = [0, 2, 0];
