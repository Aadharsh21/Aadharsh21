"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

/**
 * Lenis smooths the wheel on desktop only. Touch keeps native scroll,
 * and reduced motion keeps the browser's own scrolling.
 * GSAP's ScrollTrigger joins this loop in phase 2, loaded after first paint.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let lenis: Lenis | null = null;
    let alive = true;

    // Loaded after first paint so it never weighs on the first screen.
    const start = async () => {
      if (lenis || reduce.matches || !fine.matches) return;
      const { default: LenisCtor } = await import("lenis");
      if (!alive || lenis || reduce.matches || !fine.matches) return;
      lenis = new LenisCtor({ lerp: 0.1, smoothWheel: true, anchors: true, autoRaf: true });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };
    const sync = () => (reduce.matches || !fine.matches ? stop() : void start());

    void start();
    reduce.addEventListener("change", sync);
    fine.addEventListener("change", sync);
    return () => {
      reduce.removeEventListener("change", sync);
      fine.removeEventListener("change", sync);
      alive = false;
      stop();
    };
  }, []);

  return null;
}
