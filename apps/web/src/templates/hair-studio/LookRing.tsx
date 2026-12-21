"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useEffect, useRef, useState } from "react";
import { imageSources } from "../media";

export type RingLook = { id: string; name: string; photoUrl: string; hasSpin: boolean };

/** Gap between neighbouring figures on the ring, as a multiple of a figure's width. */
const NEIGHBOUR_GAP = 1.05;

/**
 * Every look on one ring of cut-out figures standing on a shared floor, all
 * facing the viewer, like a fashion configurator. The ring turns so the
 * active look stands at the front; the rest sit further back, smaller,
 * blurred and faded. Clicking a figure at the back brings it forward;
 * clicking the front figure opens its details. Plain CSS 3D transforms, so
 * it costs no WebGL and the photos stay real <img> tags.
 *
 * Photos with the background removed (transparent PNG/WebP) stand on the
 * floor; photos with a background still work, they just read as panels.
 *
 * `position` is unbounded (it keeps counting past the last look) so going
 * from the last look to the first turns the ring forward instead of
 * spinning all the way back.
 */
export function LookRing({
  looks,
  position,
  onSelect,
  onOpen,
}: {
  looks: RingLook[];
  position: number;
  onSelect: (index: number) => void;
  onOpen: () => void;
}) {
  const count = looks.length;
  const step = (Math.PI * 2) / Math.max(count, 1);
  // Ring radius in figure widths, so neighbours sit about NEIGHBOUR_GAP apart.
  const radius = count > 1 ? Math.max(1.3, NEIGHBOUR_GAP / (2 * Math.sin(step / 2))) : 0;

  // translateZ can't take percentages, so measure the figure box to place it in pixels.
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ perspective: "1600px" }}>
      {/* The shared floor every figure stands on. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[18%]"
        style={{ background: "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--hs-ink) 5%, transparent))" }}
      />
      <div
        ref={frame}
        // On desktop the heading sits over the stage's top left, so the ring centres a little right of it.
        className="absolute bottom-[6%] left-1/2 h-[86%] max-h-[720px] -translate-x-1/2 lg:left-[57%]"
        style={{ aspectRatio: "3 / 4", transformStyle: "preserve-3d" }}
      >
        {looks.map((look, index) => {
          const d = count > 1 ? ringOffset(index, position, count) : 0;
          const distance = Math.abs(d);
          const isFront = distance < 0.5;
          const angle = d * step;
          const x = Math.sin(angle) * radius * width;
          const z = (Math.cos(angle) - 1) * radius * width;
          return (
            <button
              key={look.id}
              type="button"
              aria-label={isFront ? `See ${look.name} up close` : `Show ${look.name}`}
              tabIndex={isFront ? 0 : -1}
              onClick={() => (isFront ? onOpen() : onSelect(index))}
              className="hs-card group absolute inset-0 cursor-pointer outline-none"
              style={{
                transform: `translate3d(${x}px, 0, ${z}px)`,
                filter: isFront ? "none" : `blur(${Math.min(6, 1 + distance * 1.5)}px)`,
                opacity: isFront ? 1 : Math.max(0.35, 0.9 - distance * 0.2),
                zIndex: Math.round(100 - distance * 10),
                visibility: width ? "visible" : "hidden",
              }}
            >
              {/* Soft contact shadow on the floor. */}
              <span
                aria-hidden
                className="absolute -bottom-[2%] left-[15%] h-[5%] w-[70%] rounded-[50%]"
                style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--hs-ink) 22%, transparent), transparent)" }}
              />
              <img
                {...imageSources(look.photoUrl, 540)}
                alt={isFront ? look.name : ""}
                draggable={false}
                loading={distance <= 1 ? "eager" : "lazy"}
                className="relative h-full w-full select-none object-contain object-bottom transition-transform duration-500 group-hover:scale-[1.015] group-focus-visible:scale-[1.015]"
              />
              {isFront && look.hasSpin ? (
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--hs-ground)]/90 px-3 py-1 text-xs font-medium tracking-wide shadow-sm backdrop-blur">
                  360° · Tap to turn
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Shortest signed distance from `from` to `index` around a ring of `count`. */
function ringOffset(index: number, from: number, count: number): number {
  let d = (index - from) % count;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}
