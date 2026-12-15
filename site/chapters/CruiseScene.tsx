"use client";

/*
 * Behaviour for chapter 4 (the markup is server-rendered in 04-Cruise.tsx):
 * draws the clouds, builds the punch-through scene and the Boeing trace.
 */

import { useEffect } from "react";
import { drawClouds } from "@/components/drawClouds";
import { setAnchor, setSceneStatus } from "@/motion/flightState";
import { enterSceneMode, loadGsap, motionAllowed, refreshWhenIdle, whenIdle, whenNear } from "@/motion/scenes";

export function CruiseScene() {
  useEffect(() => {
    const el = document.getElementById("cruise");
    if (!el) return;
    const canvases = {
      under: el.querySelector<HTMLCanvasElement>(".cr-under")!,
      wisps: el.querySelector<HTMLCanvasElement>(".cr-wisps")!,
      tops: el.querySelector<HTMLCanvasElement>(".cr-tops")!,
    };
    let drawn = false;
    const draw = () => {
      if (!drawn) return;
      drawClouds(canvases.under, "under", 3601);
      drawClouds(canvases.wisps, "wisps", 3602);
      drawClouds(canvases.tops, "tops", 3603);
    };
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    });
    ro.observe(el.querySelector(".cr-stage")!);
    whenNear(el)
      .then(() => whenIdle(600))
      .then(() => {
        drawn = true;
        draw();
      });

    let cleanup: (() => void) | undefined;
    let dead = false;
    if (motionAllowed()) {
      whenNear(el, "250% 0px")
        .then(() => loadGsap())
        .then(({ gsap, ScrollTrigger }) => {
          if (dead) return;
          enterSceneMode();
          const q = (s: string) => el.querySelector<HTMLElement>(s)!;
          const ctx = gsap.context(() => {
            // Punch-through
            const stage = q(".cr-stage");
            const night = q(".cr-night");
            const white = q(".cr-white");
            const trail = q(".cr-trail");
            const title = el.querySelectorAll<HTMLElement>(".cr-title-line");
            const sub = q(".cr-sub");
            const vh = () => window.innerHeight;

            gsap.set(canvases.under, { yPercent: -35 }); // the deck is already overhead as the stage arrives
            gsap.set(canvases.wisps, { autoAlpha: 0 });
            gsap.set(canvases.tops, { yPercent: 60 });
            gsap.set(white, { autoAlpha: 0 });
            gsap.set(trail, { scaleY: 0.55 });
            gsap.set(title, { yPercent: 110 });
            gsap.set(sub, { opacity: 0, y: 16 });
            setSceneStatus("cruise", { phase: "CRUISE", place: "CLOUD DECK", altitude: 36000, seatbelt: false });
            // Until the jet breaks out of the deck the sky is still night; the white flood hides the switch.
            el.dataset.sky = "midnight";

            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "+=100%",
                refreshPriority: 10,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const p = self.progress;
                  const out = p > 0.5;
                  // night below the deck, cloud white inside it, day above it
                  const sky = p < 0.28 ? "midnight" : p < 0.55 ? "cloud" : "day";
                  if (el.dataset.sky !== sky) {
                    el.dataset.sky = sky;
                    window.dispatchEvent(new Event("aa:sky")); // let the sky engine repaint now
                  }
                  setSceneStatus("cruise", {
                    phase: "CRUISE",
                    place: out ? "OVER TEMPE" : "CLOUD DECK",
                    altitude: 36000,
                    seatbelt: false,
                  });
                },
              },
            });
            // The climb into the deck is short; the break-out and the title get the scroll.
            tl.to(canvases.under, { yPercent: 0, duration: 1.4, ease: "aa.move" }, 0)
              .to(trail, { scaleY: 1, duration: 1.8, ease: "aa.move" }, 0)
              .to(white, { autoAlpha: 1, duration: 1.2, ease: "aa.move" }, 1.0)
              .to(canvases.wisps, { autoAlpha: 1, duration: 0.6 }, 1.2)
              .fromTo(canvases.wisps, { yPercent: -30 }, { yPercent: 40, duration: 2.6 }, 1.2)
              .set(night, { autoAlpha: 0 }, 2.2)
              .set(canvases.under, { autoAlpha: 0 }, 2.2)
              .to(canvases.wisps, { autoAlpha: 0, duration: 0.6 }, 3.2)
              .to(white, { autoAlpha: 0, duration: 1.4, ease: "aa.enter" }, 3.4)
              .to(canvases.tops, { yPercent: 0, duration: 2, ease: "aa.enter" }, 3.4)
              .to(trail, { autoAlpha: 0, duration: 0.6 }, 3.6)
              .to(title, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: "aa.enter" }, 4.4)
              .to(sub, { opacity: 1, y: 0, duration: 0.6, ease: "aa.enter" }, 4.8)
              .to({}, { duration: 1.2 }, 5.4);
            void vh;
            setAnchor("cruise", () => {
              const st = tl.scrollTrigger;
              return st ? st.start + (st.end - st.start) * 0.7 : 0;
            });

            // The Boeing trace: the contrail draws through the stages as you read.
            const trace = q(".tr-flow");
            const nodes = el.querySelectorAll<HTMLElement>(".tr-node");
            gsap.set("#tr-line", { drawSVG: "0% 0%" });
            gsap.set(nodes, { attr: { "data-lit": "false" } });
            const tt = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: trace, start: "top 75%", end: "bottom 45%", scrub: 0.6, refreshPriority: 9 },
            });
            tt.to("#tr-line", { drawSVG: "0% 100%", duration: 1 }, 0);
            nodes.forEach((n, i) => tt.set(n, { attr: { "data-lit": "true" } }, (i / (nodes.length - 1)) * 0.98));
            tt.to(".tr-check", { attr: { "data-lit": "true" }, duration: 0.01 }, 0.99);
          }, el);
          refreshWhenIdle(ScrollTrigger);
          cleanup = () => {
            ctx.revert();
            el.dataset.sky = "day";
          };
        });
    }

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cleanup?.();
    };
  }, []);

  return null;
}
