"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { ArrowLeftIcon } from "lucide-react";
import { lookImage } from "@glamsite/shared/shop";
import type { Product } from "@glamsite/shared/types";
import { imageSources } from "../media";
import { SpinViewer } from "./SpinViewer";

/**
 * The stage in detail mode: the chosen wig alone, on the same floor spot it
 * stood on in the ring, as a 360° spin when it has one, otherwise its photo.
 */
export function LookDetail({ look, onClose }: { look: Product; onClose: () => void }) {
  const hasSpin = look.spinFrames.length >= 2;
  return (
    <div className="hs-fade absolute inset-0">
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[18%]"
        style={{ background: "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--hs-ink) 5%, transparent))" }}
      />
      <div className="absolute bottom-[6%] left-1/2 h-[86%] max-h-[720px] -translate-x-1/2 lg:left-[57%]" style={{ aspectRatio: "3 / 4" }}>
        <span
          aria-hidden
          className="absolute -bottom-[2%] left-[15%] h-[5%] w-[70%] rounded-[50%]"
          style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--hs-ink) 22%, transparent), transparent)" }}
        />
        {hasSpin ? (
          <SpinViewer key={look.id} frames={look.spinFrames} alt={look.name} />
        ) : (
          <img {...imageSources(lookImage(look), 540)} alt={look.name} className="relative h-full w-full object-contain object-bottom" />
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-[var(--hs-line)] bg-[var(--hs-ground)] px-4 py-2 text-sm hover:border-[var(--hs-ink)] md:right-6 md:top-6"
      >
        <ArrowLeftIcon className="size-4" aria-hidden />
        All looks
      </button>
      {hasSpin ? (
        <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-[var(--hs-muted)] lg:left-[57%]">
          Drag to turn it around
        </p>
      ) : null}
    </div>
  );
}
