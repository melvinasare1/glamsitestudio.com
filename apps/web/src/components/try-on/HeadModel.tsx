"use client";

import { useGLTF } from "@react-three/drei";

export const BASE_HEAD_URL = "/models/base-head/head.glb";

export function HeadModel() {
  const { scene } = useGLTF(BASE_HEAD_URL);
  return <primitive object={scene} />;
}

useGLTF.preload(BASE_HEAD_URL);
