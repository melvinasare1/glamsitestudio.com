"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { SCALP_ATTACH_POINT } from "./constants";

const FADE_MS = 280;

function WigMesh({ url, targetOpacity }: { url: string; targetOpacity: number }) {
  const { scene } = useGLTF(url);

  const cloned = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const material = (obj.material as THREE.MeshStandardMaterial).clone();
        material.transparent = true;
        material.opacity = 0;
        obj.material = material;
      }
    });
    return clone;
  }, [scene]);

  useFrame((_, delta) => {
    const step = Math.min(1, delta * (1000 / FADE_MS));
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const material = obj.material as THREE.MeshStandardMaterial;
        material.opacity = THREE.MathUtils.lerp(material.opacity, targetOpacity, step);
      }
    });
  });

  return <primitive object={cloned} position={SCALP_ATTACH_POINT} />;
}

interface Layer {
  url: string;
  key: number;
  opacity: 0 | 1;
}

/**
 * Crossfades between wigs instead of popping: the outgoing wig fades to 0
 * while the incoming one fades to 1, and the outgoing layer unmounts once
 * both fades finish.
 */
export function WigSwitcher({ url }: { url: string | null }) {
  const [layers, setLayers] = useState<Layer[]>(() => (url ? [{ url, key: 0, opacity: 1 }] : []));
  const nextKey = useRef(1);

  useEffect(() => {
    setLayers((prev) => {
      const fadingOut = prev.map((layer) => ({ ...layer, opacity: 0 as const }));
      return url ? [...fadingOut, { url, key: nextKey.current++, opacity: 1 as const }] : fadingOut;
    });

    const timeout = setTimeout(() => {
      setLayers((prev) => prev.filter((layer) => layer.opacity === 1));
    }, FADE_MS + 60);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return (
    <>
      {layers.map((layer) => (
        <WigMesh key={layer.key} url={layer.url} targetOpacity={layer.opacity} />
      ))}
    </>
  );
}
