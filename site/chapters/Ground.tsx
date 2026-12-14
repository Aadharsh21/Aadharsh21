"use client";

/*
 * The ground scene: the departures screen and the takeoff from Madurai as one pinned shot.
 *
 * Scroll timeline (10 units over three screens of scroll):
 *   0.0  your flight flips to DEPARTED on the board
 *   0.2  name and buttons leave upward; the board folds down to one white line
 *   2.1  the line slides to the middle and swings round into the runway centerline
 *   3.1  the runway, its lights and Madurai fade up; the jet sits at the threshold
 *   4.2  the takeoff roll: lights stream past faster and faster
 *   6.9  rotation; 7.3 liftoff, the contrail grows from the tail; 7.8 gear up
 *   7.9  the ground and the city drop away below
 * Every step is scrubbed, so scrolling back rewinds it exactly.
 * With reduced motion, none of this runs: both chapters stay as plain screens.
 */

import { useEffect, useRef } from "react";
import { flipFlightStatus } from "@/components/boardApi";
import { flyTo, setAnchor, setSceneStatus } from "@/motion/flightState";
import { enterSceneMode, loadGsap, motionAllowed } from "@/motion/scenes";

const PERIOD = 360; // repeat length of the runway light pattern (90, 120 and 180px rows), px

export function Ground({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !motionAllowed()) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;

      enterSceneMode();
      const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s);
      const hero = q(".hero-block");
      const board = q(".board");
      const foot = q(".intro-foot");
      const line = q(".tk-line");
      const ground = q(".tk-ground");
      const lights = q(".tk-lights");
      const fixed = q(".tk-fixed");
      const city = q(".tk-city");
      const jet = q(".tk-jet");
      const gear = q<SVGGElement>(".jet-gear");
      const trail = q(".tk-trail");
      const title = q(".tk-title-line");
      const titleWrap = q(".tk-title");
      if (!hero || !board || !line || !ground || !lights || !fixed || !city || !jet || !trail || !title || !titleWrap) return;

      let flipped = false;

      const ctx = gsap.context(() => {
        const vh = () => window.innerHeight;

        // The fold line starts exactly where the board's middle is.
        const placeLine = () => {
          const r = board.getBoundingClientRect();
          const base = el.getBoundingClientRect();
          line.style.left = `${r.left - base.left}px`;
          line.style.width = `${r.width}px`;
          line.style.top = `${r.top - base.top + r.height / 2 - 1}px`;
        };
        placeLine();

        setSceneStatus("departures", { phase: "AT GATE", place: "MADURAI", altitude: 0, seatbelt: true });
        const roll = { d: 0 };
        const setRoll = () => {
          lights.style.transform = `translate3d(0, ${roll.d % PERIOD}px, 0)`;
          fixed.style.transform = `translate3d(0, ${roll.d}px, 0)`;
        };

        gsap.set(board, { clipPath: "inset(0% 0% 0% 0% round 14px)" });
        gsap.set(line, { autoAlpha: 0 });
        gsap.set([ground, city], { autoAlpha: 0 });
        gsap.set(jet, { autoAlpha: 0, y: 30 });
        gsap.set(title, { yPercent: 110 });
        gsap.set(trail, { scaleY: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            // Pin once the whole opening has been seen: on short screens that is after a short scroll.
            start: "bottom bottom",
            end: "+=150%",
            refreshPriority: 30,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefresh: placeLine,
            onUpdate: (self) => {
              const p = self.progress;
              // DEPARTED as soon as the visitor starts scrolling; BOARDING again at the very top.
              if (p > 0.02 && !flipped) {
                flipped = true;
                flipFlightStatus("DEPARTED");
              } else if (p <= 0.02 && flipped) {
                flipped = false;
                flipFlightStatus("BOARDING");
              }
              const liftoff = 0.73;
              setSceneStatus("departures", {
                phase: p < 0.08 ? "AT GATE" : p < liftoff ? "TAKEOFF" : "CLIMBING",
                place: "MADURAI",
                altitude: p < liftoff ? 0 : ((p - liftoff) / (1 - liftoff)) * 2500,
                seatbelt: true,
              });
            },
          },
        });

        // Middle of the stage (the bottom screen of the opening), in the wrapper's coordinates
        const center = () => el.offsetHeight - vh() / 2 - (parseFloat(line.style.top) || 0);

        tl.to(foot, { autoAlpha: 0, duration: 0.5 }, 0)
          .to(hero, { y: () => -0.3 * vh(), opacity: 0, duration: 1.4, ease: "aa.exit" }, 0.2)
          .to(board, { clipPath: "inset(50% 0% 50% 0% round 14px)", duration: 1.2, ease: "aa.move" }, 0.9)
          .to(line, { autoAlpha: 1, duration: 0.15 }, 1.95)
          .to(line, { y: center, duration: 0.8, ease: "aa.move" }, 2.1)
          .to(line, { rotation: 90, scaleX: 0.5, duration: 0.9, ease: "aa.move" }, 2.6)
          .to(ground, { autoAlpha: 1, duration: 0.8 }, 3.1)
          .to(line, { autoAlpha: 0, duration: 0.4 }, 3.5)
          .to(city, { autoAlpha: 1, duration: 0.8 }, 3.2)
          .to(jet, { autoAlpha: 1, y: 0, duration: 0.7, ease: "aa.enter" }, 3.4)
          .to(title, { yPercent: 0, duration: 0.7, ease: "aa.enter" }, 3.6)
          .to(roll, { d: 7200, duration: 3.4, ease: "power2.in", onUpdate: setRoll }, 4.2)
          .to(jet, { y: () => -0.02 * vh(), duration: 0.4, ease: "aa.move" }, 6.9)
          .to(jet, { y: () => -0.36 * vh(), scale: 0.6, duration: 2.2, ease: "aa.move" }, 7.3)
          .to(trail, { scaleY: 1, duration: 2.2, ease: "aa.move" }, 7.3)
          .to(gear, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.5 }, 7.8)
          .to(ground, { y: () => 0.6 * vh(), autoAlpha: 0, duration: 2, ease: "aa.exit" }, 7.9)
          .to(city, { y: () => 0.45 * vh(), autoAlpha: 0, duration: 2, ease: "aa.exit" }, 7.9)
          .to(titleWrap, { opacity: 0, y: -40, duration: 0.8, ease: "aa.exit" }, 8.6)
          .to({}, { duration: 0.4 }, 9.6);

        // Route menu: Departures is the top; Takeoff starts when the runway is up.
        setAnchor("departures", () => 0);
        setAnchor("takeoff", () => {
          const st = tl.scrollTrigger;
          return st ? st.start + (st.end - st.start) * 0.4 : 0;
        });
        // Text that has left the screen stays readable to screen readers (opacity, not visibility).
        // If keyboard focus lands on the faded name or buttons, fly back to the top so they are seen.
        const onFocus = (e: FocusEvent) => {
          if (hero.contains(e.target as Node) && Number(getComputedStyle(hero).opacity) < 0.5) flyTo("departures");
        };
        hero.addEventListener("focusin", onFocus);
        return () => hero.removeEventListener("focusin", onFocus);
      }, el);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      cleanup = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={root} className="ground">
      {children}
    </div>
  );
}
