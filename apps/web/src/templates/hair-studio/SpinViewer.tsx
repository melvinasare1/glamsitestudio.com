"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useEffect, useMemo, useRef, useState } from "react";
import { imageSources, resizedUrl } from "../media";

/** Pixels of horizontal drag per full turn, as a share of the viewer's width. */
const DRAG_PER_TURN = 1.6;
/** Auto-turn on open: one full turn in this many milliseconds. */
const INTRO_TURN_MS = 2600;
/** With this few frames or fewer, neighbouring frames crossfade so the spin looks smooth. */
const CROSSFADE_MAX_FRAMES = 12;

/**
 * 360° photo spin: an ordered set of frames (frame 0 faces front, then
 * clockwise in even steps). Drag or swipe sideways to turn it, or use the
 * arrow keys when focused. It turns once on its own when it opens so
 * visitors see it can.
 */
export function SpinViewer({ frames: originals, alt }: { frames: string[]; alt: string }) {
  const count = originals.length;
  const [loaded, setLoaded] = useState(0);
  // Continuous position in frames; the shown frame is its value mod count.
  const [turn, setTurn] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const intro = useRef<number | null>(null);

  // Frames are fetched at the size this screen shows them, not the stored
  // size: a phone turns 36 small files, not 36 desktop ones. The width is
  // measured once on mount, so the preload and the <img>s ask for one file.
  const [pixels, setPixels] = useState(0);
  useEffect(() => {
    const width = box.current?.clientWidth ?? 0;
    setPixels(Math.ceil(Math.max(width, 160) * Math.min(window.devicePixelRatio || 1, 2)));
  }, []);
  const frames = useMemo(
    () => (pixels ? originals.map((src) => resizedUrl(src, pixels)) : []),
    [originals, pixels],
  );

  // Preload every frame before showing the spin, so dragging never flickers.
  useEffect(() => {
    setLoaded(0);
    if (!frames.length) return;
    let alive = true;
    for (const src of frames) {
      const image = new Image();
      image.src = src;
      // decode() finishes only once the pixels are ready to paint, so the
      // first time a frame is shown it can't come up blank for a moment.
      image
        .decode()
        .catch(() => undefined)
        .then(() => alive && setLoaded((value) => value + 1));
    }
    return () => {
      alive = false;
    };
  }, [frames]);

  const ready = frames.length > 0 && loaded >= count;

  // One slow turn once everything has loaded, unless the visitor prefers less motion.
  useEffect(() => {
    if (!ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const started = performance.now();
    function tick(now: number) {
      const progress = Math.min(1, (now - started) / INTRO_TURN_MS);
      const eased = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
      setTurn(eased * count);
      intro.current = progress < 1 ? requestAnimationFrame(tick) : null;
    }
    intro.current = requestAnimationFrame(tick);
    return () => {
      if (intro.current) cancelAnimationFrame(intro.current);
    };
  }, [ready, count]);

  function stopIntro() {
    if (intro.current) cancelAnimationFrame(intro.current);
    intro.current = null;
  }

  function onPointerDown(event: React.PointerEvent) {
    stopIntro();
    drag.current = { x: event.clientX, start: turn };
    (event.target as Element).setPointerCapture?.(event.pointerId);
  }
  function onPointerMove(event: React.PointerEvent) {
    const start = drag.current;
    const width = box.current?.clientWidth ?? 1;
    if (!start) return;
    // Drag right turns her to her left, like grabbing a turntable.
    setTurn(start.start - ((event.clientX - start.x) / (width * DRAG_PER_TURN)) * count);
  }
  function endDrag() {
    if (!drag.current) return;
    drag.current = null;
    // Settle on the nearest frame when there's no crossfade to hide the in-between.
    if (count > CROSSFADE_MAX_FRAMES) setTurn((value) => Math.round(value));
  }
  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    stopIntro();
    setTurn((value) => Math.round(value) + (event.key === "ArrowRight" ? 1 : -1));
  }

  const wrapped = ((turn % count) + count) % count;
  const base = Math.floor(wrapped);
  const next = (base + 1) % count;
  const mix = count <= CROSSFADE_MAX_FRAMES ? wrapped - base : 0;

  return (
    <div
      ref={box}
      role="img"
      aria-label={`${alt}, 360° view. Drag or use the arrow keys to turn.`}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className="relative h-full w-full cursor-grab select-none outline-none active:cursor-grabbing"
      style={{ touchAction: "pan-y" }}
    >
      {ready ? (
        // Every frame stays mounted and decoded; turning only changes which
        // one is visible. Swapping one <img>'s src instead made the browser
        // repaint from scratch, which showed as a white flash. The frame
        // underneath stays fully opaque and the next one fades in on top, so
        // the figure never goes see-through mid-turn.
        frames.map((src, index) => {
          const opacity = index === base ? 1 : index === next ? mix : 0;
          return (
            <img
              key={index}
              src={src}
              alt=""
              draggable={false}
              decoding="sync"
              className="absolute inset-0 h-full w-full object-contain object-bottom"
              style={{ opacity, zIndex: index === next ? 2 : index === base ? 1 : 0, willChange: "opacity" }}
            />
          );
        })
      ) : (
        <>
          <img {...imageSources(originals[0], 540)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain object-bottom opacity-60" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--hs-ground)]/90 px-3 py-1 text-xs text-[var(--hs-muted)]">
            Loading 360° {Math.round((loaded / count) * 100)}%
          </span>
        </>
      )}
    </div>
  );
}
