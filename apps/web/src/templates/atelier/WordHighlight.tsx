"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./atelier.module.css";

/**
 * A statement that rests at half ink and turns to full ink word by word as it
 * crosses the middle of the screen (and runs back on the way up). Words after
 * a colon or dash, the statement's punchline, light up in the brand colour.
 * Readable at rest; under reduced motion it is simply fully inked.
 */
export function WordHighlight({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(/\s+/).filter(Boolean);
  const pivot = words.findIndex((word) => /[:—–]$/.test(word));
  const [lit, setLit] = useState(words.length);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top reaches 80% of the viewport, 1 when the bottom reaches 50%.
      const start = vh * 0.8;
      const end = vh * 0.5;
      const progress = (start - rect.top) / (start - end + rect.height);
      setLit(Math.round(Math.min(1, Math.max(0, progress)) * words.length));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [words.length]);

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <span key={index}>
          <span className={styles.word} data-lit={index < lit} data-strong={pivot >= 0 && index > pivot}>
            {word}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}
