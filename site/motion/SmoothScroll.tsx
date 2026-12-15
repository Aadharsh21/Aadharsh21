"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { flyTo } from "./flightState";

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
      lenis = new LenisCtor({ lerp: 0.1, smoothWheel: true, autoRaf: true });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };
    const sync = () => (reduce.matches || !fine.matches ? stop() : void start());

    // Keyboard focus that a pinned scene pushed off screen gets brought back into view.
    let raf = 0;
    let later = 0;
    const bringIntoView = (el: HTMLElement) => {
      if (document.activeElement !== el) return;
      const r = el.getBoundingClientRect();
      if (r.top >= 64 && r.bottom <= window.innerHeight) return;
      const y = window.scrollY + r.top - window.innerHeight * 0.4;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
    };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || !el.matches?.(":focus-visible")) return;
      cancelAnimationFrame(raf);
      clearTimeout(later);
      raf = requestAnimationFrame(() => requestAnimationFrame(() => bringIntoView(el)));
      // a pinned scene can settle a moment later and move it again
      later = window.setTimeout(() => bringIntoView(el), 260);
    };
    document.addEventListener("focusin", onFocus);

    // In-page links (skip link, project index, "used in" links) fly through flyTo, which keeps
    // correcting while scenes on the way settle; the target then takes focus for keyboard users.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      const id = a?.getAttribute("href")?.slice(1);
      if (!a || !id || !document.getElementById(id)) return;
      e.preventDefault();
      history.replaceState(null, "", `#${id}`);
      flyTo(id);
      const target = document.getElementById(id)!;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      window.setTimeout(() => target.focus({ preventScroll: true }), 60);
    };
    document.addEventListener("click", onClick);

    void start();
    reduce.addEventListener("change", sync);
    fine.addEventListener("change", sync);
    return () => {
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      clearTimeout(later);
      reduce.removeEventListener("change", sync);
      fine.removeEventListener("change", sync);
      alive = false;
      stop();
    };
  }, []);

  return null;
}
