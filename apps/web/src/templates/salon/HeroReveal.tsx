"use client";

import { useEffect, useRef } from "react";

/**
 * The hero's one entrance moment: eyebrow, headline, subheadline and CTA
 * rise in with a short stagger, once, on load. Everything else on the page
 * is still — no scroll-triggered fades (see the Taste skill's "never" list).
 *
 * Uses the browser's own Web Animations API rather than an animation
 * library, so the template ships no extra script for it.
 */
export function HeroReveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>("[data-enter]");
    if (!targets.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations = Array.from(targets, (target, index) =>
      target.animate(
        [
          { opacity: 0, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 700,
          delay: 100 + index * 90,
          // power3.out
          easing: "cubic-bezier(0.215, 0.61, 0.355, 1)",
          fill: "backwards",
        }
      )
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
