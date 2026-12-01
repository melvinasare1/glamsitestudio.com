// Generates the placeholder head/wig GLBs used to prove the try-on viewer's
// loading + attachment pipeline (Stage A/B) before real 3D assets exist.
// Convention: origin at base of neck, +Y up, 1 unit = 1 meter. The head and
// every wig are authored in the same shared coordinate frame so loading each
// GLB's root at scene origin lines them up without per-model offsets.
//
// Re-run with: node scripts/generate-placeholder-models.mjs
import * as THREE from "three";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// GLTFExporter's binary path reads a Blob via the browser FileReader API;
// Node has Blob but not FileReader, so shim the one method it calls.
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const base64 = Buffer.from(buf).toString("base64");
        this.result = `data:${blob.type || "application/octet-stream"};base64,${base64}`;
        this.onloadend?.();
      });
    }
  };
}

const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modelsDir = path.join(__dirname, "..", "public", "models");

function exportGlb(scene, outPath) {
  return new Promise((resolve, reject) => {
    new GLTFExporter().parse(
      scene,
      async (result) => {
        await mkdir(path.dirname(outPath), { recursive: true });
        await writeFile(outPath, Buffer.from(result));
        resolve();
      },
      reject,
      { binary: true }
    );
  });
}

function buildHead() {
  const scene = new THREE.Scene();
  scene.name = "Head";

  const skin = new THREE.MeshStandardMaterial({ color: 0xe0b08c, roughness: 0.7 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), skin);
  head.name = "HeadMesh";
  head.position.set(0, 1.5, 0);
  scene.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.4, 24), skin);
  neck.name = "NeckMesh";
  neck.position.set(0, 1.0, 0);
  scene.add(neck);

  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.35, 24), skin);
  shoulders.name = "ShouldersMesh";
  shoulders.position.set(0, 0.6, 0);
  scene.add(shoulders);

  // Empty node marking where a wig's local origin should sit when attached.
  const scalpPoint = new THREE.Object3D();
  scalpPoint.name = "ScalpPoint";
  scalpPoint.position.set(0, 2.0, 0);
  scene.add(scalpPoint);

  return scene;
}

function buildWig({ name, color, longBack }) {
  const scene = new THREE.Scene();
  scene.name = name;

  const hair = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.05 });

  // Dome authored around local origin == the head's ScalpPoint (0, 2.0, 0 in
  // head space), so placing this scene's root at the head's ScalpPoint world
  // position attaches it correctly with no per-wig offset.
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 32, 32, 0, Math.PI * 2, 0, Math.PI / 1.7),
    hair
  );
  dome.name = "DomeMesh";
  dome.position.set(0, -0.08, 0);
  scene.add(dome);

  if (longBack) {
    const length = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 24, 1, true), hair);
    length.name = "LengthMesh";
    length.position.set(0, -0.95, -0.05);
    length.rotation.x = Math.PI;
    scene.add(length);
  }

  return scene;
}

await exportGlb(buildHead(), path.join(modelsDir, "base-head", "head.glb"));
await exportGlb(
  buildWig({ name: "Bob", color: 0x2b1b12, longBack: false }),
  path.join(modelsDir, "wigs", "bob", "wig.glb")
);
await exportGlb(
  buildWig({ name: "LongWave", color: 0x4a2c1a, longBack: true }),
  path.join(modelsDir, "wigs", "long-wave", "wig.glb")
);

console.log("Placeholder models written to", modelsDir);
