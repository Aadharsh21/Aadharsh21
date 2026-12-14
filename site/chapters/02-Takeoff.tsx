"use client";

/*
 * Chapter 2: takeoff from Madurai (night).
 * Without scenes (reduced motion, no scripts) this is a still: the runway at rest,
 * the jet at the threshold, Madurai on the horizon. With scenes, chapters/Ground.tsx
 * pins it under the departures board and scrubs the takeoff roll.
 */

import { useEffect, useRef } from "react";
import { chapterAttrs, origin } from "@/content/profile";
import { DrawnJet } from "@/jet/DrawnJet";
import { drawMadurai } from "@/components/drawMadurai";
import { whenIdle } from "@/motion/scenes";

export function Takeoff() {
  const city = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = city.current;
    if (!c) return;
    let raf = 0;
    let live = true;
    const draw = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => drawMadurai(c));
    };
    const ro = new ResizeObserver(draw);
    // The city is drawn after the opening has painted; it is hidden until the runway appears.
    whenIdle(800).then(() => {
      if (!live) return;
      draw();
      ro.observe(c);
    });
    return () => {
      live = false;
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section {...chapterAttrs("takeoff")} aria-labelledby="takeoff-h" className="takeoff">
      <div className="tk-stage">
        <canvas ref={city} className="tk-city" aria-hidden="true" />
        <div className="tk-ground" aria-hidden="true">
          <div className="tk-runway">
            <div className="tk-asphalt" />
            <div className="tk-lights" />
            <div className="tk-fixed">
              <div className="tk-threshold" />
            </div>
          </div>
        </div>
        <div className="tk-trail" aria-hidden="true" />
        <div className="tk-jet" aria-hidden="true">
          <DrawnJet className="h-auto w-full" />
        </div>
        <div className="tk-line" aria-hidden="true" />
        <h2 id="takeoff-h" className="tk-title font-display">
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="tk-title-line inline-block">{origin.born}</span>
          </span>
        </h2>
      </div>
    </section>
  );
}
