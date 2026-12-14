"use client";

/*
 * The sky and the flight status, both read from the scroll position.
 *
 * Sky: stacked full-screen color fields behind the page. The chapter under the middle
 * of the screen owns the sky; near a boundary the two neighbours crossfade, so the color
 * world changes with no visible seam. With reduced motion the sky still changes by chapter,
 * with a short fade instead of a blend.
 *
 * Status: each chapter declares its phase, place and altitude. Scene chapters publish
 * live values (altitude counting during the climb) through flightState.
 */

import { useEffect, useRef } from "react";
import { getSceneStatus, setStatus } from "./flightState";

const SKIES = ["night", "midnight", "day", "cloud"] as const;
type Sky = (typeof SKIES)[number];
const BLEND = 0.28; // fraction of the viewport over which two skies crossfade

export function FlightDirector() {
  const layers = useRef<Partial<Record<Sky, HTMLDivElement | null>>>({});

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const last: Partial<Record<Sky, number>> = {};

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const mid = vh / 2;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
      const weights: Record<Sky, number> = { night: 0, midnight: 0, day: 0, cloud: 0 };

      let active: HTMLElement | null = null;
      for (let i = 0; i < sections.length; i += 1) {
        const s = sections[i]!;
        // Pinned scenes are measured by their pin spacer so the sky holds while they play.
        const box = (s.closest(".pin-spacer") as HTMLElement | null) ?? s;
        const r = box.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          active = s;
          const sky = (s.dataset.sky ?? "night") as Sky;
          const next = sections[i + 1];
          const prev = sections[i - 1];
          const band = vh * BLEND;
          if (!reduce.matches && next && r.bottom - mid < band) {
            const t = 1 - (r.bottom - mid) / band; // 0 far from edge, 1 at the edge
            const k = t * 0.5;
            weights[sky] += 1 - k;
            weights[(next.dataset.sky ?? "night") as Sky] += k;
          } else if (!reduce.matches && prev && mid - r.top < band) {
            const t = 1 - (mid - r.top) / band;
            const k = t * 0.5;
            weights[sky] += 1 - k;
            weights[(prev.dataset.sky ?? "night") as Sky] += k;
          } else {
            weights[sky] += 1;
          }
          break;
        }
      }
      if (!active) weights.night = 1;

      // The top bar reads the dominant sky to keep its text legible on light skies.
      let dominant: Sky = "night";
      for (const sky of SKIES) if (weights[sky] > weights[dominant]) dominant = sky;
      if (document.documentElement.dataset.sky !== dominant) document.documentElement.dataset.sky = dominant;

      // Paint bottom-up: night is the base, others sit on top with their weight.
      for (const sky of SKIES) {
        const el = layers.current[sky];
        if (!el || sky === "night") continue;
        const w = Math.round(weights[sky] * 1000) / 1000;
        if (last[sky] !== w) {
          last[sky] = w;
          el.style.opacity = String(w);
        }
      }

      if (active) {
        const id = active.dataset.chapter ?? "";
        const scene = active.dataset.scene === "true" && document.documentElement.classList.contains("scenes");
        const live = scene ? getSceneStatus(id) : undefined;
        setStatus({
          chapter: id,
          phase: live?.phase ?? active.dataset.phase ?? "",
          place: live?.place ?? active.dataset.place ?? "",
          altitude: live?.altitude ?? Number(active.dataset.alt ?? 0),
          seatbelt: live?.seatbelt ?? active.dataset.seatbelt === "on",
        });
      }
    };

    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("aa:sky", request);
    return () => {
      window.removeEventListener("aa:sky", request);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="sky" aria-hidden="true">
      {SKIES.map((sky) => (
        <div
          key={sky}
          ref={(el) => {
            layers.current[sky] = el;
          }}
          className={`sky-layer sky-${sky}`}
          style={{ opacity: sky === "night" ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
