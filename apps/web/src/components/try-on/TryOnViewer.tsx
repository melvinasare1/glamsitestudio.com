"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useProgress } from "@react-three/drei";
import { HeadModel } from "./HeadModel";
import { WigSwitcher } from "./WigModel";
import { ModelErrorBoundary } from "./ModelErrorBoundary";

interface TryOnViewerProps {
  wigUrl?: string | null;
  className?: string;
}

function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-2 text-sm text-neutral-500">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
        <span>Loading {Math.round(progress)}%</span>
      </div>
    </div>
  );
}

function ErrorFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-neutral-50 px-6 text-center">
      <p className="text-sm text-neutral-500">The 3D model couldn&apos;t be loaded. Please try again.</p>
    </div>
  );
}

export function TryOnViewer({ wigUrl = null, className }: TryOnViewerProps) {
  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-neutral-50 ${className ?? ""}`}
      style={{ touchAction: "none" }}
    >
      <ModelErrorBoundary fallback={<ErrorFallback />}>
        <Canvas camera={{ position: [0, 1.5, 4.2], fov: 35 }} dpr={[1, 2]}>
          <color attach="background" args={["#f7f5f3"]} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[2, 3, 2]} intensity={1.1} />
          <directionalLight position={[-2, 1, -1]} intensity={0.35} />
          <Suspense fallback={null}>
            <HeadModel />
            <WigSwitcher url={wigUrl} />
          </Suspense>
          <OrbitControls
            enablePan={false}
            minDistance={2.2}
            maxDistance={5.5}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.7}
            target={[0, 1.45, 0]}
          />
        </Canvas>
      </ModelErrorBoundary>
      <LoadingOverlay />
    </div>
  );
}
