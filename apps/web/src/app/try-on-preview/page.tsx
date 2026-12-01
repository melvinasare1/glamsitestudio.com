"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { BASE_HEAD_URL } from "@/components/try-on/HeadModel";

// Three.js needs a browser, so keep it out of the server bundle entirely.
const TryOnViewer = dynamic(
  () => import("@/components/try-on/TryOnViewer").then((mod) => mod.TryOnViewer),
  { ssr: false }
);

const WIGS = [
  { id: "bob", name: "Bob", url: "/models/wigs/bob/wig.glb" },
  { id: "long-wave", name: "Long Wave", url: "/models/wigs/long-wave/wig.glb" },
] as const;

const BROKEN_URL = "/models/wigs/does-not-exist/wig.glb";

/**
 * Temporary harness for Stage A/B of the try-on viewer — exercised manually
 * in a browser while building the viewer, removed once Stage E wires
 * TryOnViewer into a real shop section. Not linked from anywhere.
 */
export default function TryOnPreviewPage() {
  const [wigUrl, setWigUrl] = useState<string | null>(WIGS[0].url);
  const [simulateError, setSimulateError] = useState(false);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center gap-6 p-8">
      <h1 className="text-xl font-medium text-neutral-800">Try-on viewer preview</h1>
      <div className="w-full max-w-sm">
        <TryOnViewer
          key={simulateError ? "broken" : "ok"}
          wigUrl={simulateError ? BROKEN_URL : wigUrl}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSimulateError(false);
            setWigUrl(null);
          }}
          className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100"
        >
          No wig
        </button>
        {WIGS.map((wig) => (
          <button
            key={wig.id}
            type="button"
            onClick={() => {
              setSimulateError(false);
              setWigUrl(wig.url);
            }}
            className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100"
          >
            {wig.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSimulateError(true)}
          className="rounded-full border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          Simulate load failure
        </button>
      </div>
      <p className="text-xs text-neutral-400">Base head: {BASE_HEAD_URL}</p>
    </main>
  );
}
