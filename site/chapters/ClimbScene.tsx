"use client";

/*
 * Behaviour for chapter 3 (the markup is server-rendered in 03-Climb.tsx):
 * lays out the routes, draws Dubai, and builds the pinned climb scene.
 */

import { useEffect } from "react";
import { drawDubai } from "@/components/drawDubai";
import { setAnchor, setSceneStatus } from "@/motion/flightState";
import { enterSceneMode, loadGsap, motionAllowed, whenIdle, whenNear } from "@/motion/scenes";

function coast(width: number) {
  return width < 768 ? { c0: 0.3, c1: 0.0 } : { c0: 0.5, c1: -0.05 };
}

/** A quadratic curve from a to b that bows to one side, as a flight path does on a map. */
function curve(a: DOMPoint, b: DOMPoint, bow: number) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * len * bow;
  const cy = my + (dx / len) * len * bow;
  return `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`;
}

export function ClimbScene() {
  useEffect(() => {
    const el = document.getElementById("climb");
    const cv = el?.querySelector<HTMLCanvasElement>(".cl-city-canvas");
    if (!el || !cv) return;

    const stage = el.querySelector<HTMLElement>(".cl-stage")!;
    // Pins are zero-size points placed with left/top inside full-stage layers,
    // so their offsets are stage coordinates whatever the layers' transforms are.
    const pinPoint = (name: string) => {
      const pin = el.querySelector<HTMLElement>(`[data-pin="${name}"]`);
      return pin ? new DOMPoint(pin.offsetLeft, pin.offsetTop) : new DOMPoint(0, 0);
    };

    let cityReady = false;
    const layoutPaths = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      for (const svg of el.querySelectorAll<SVGSVGElement>(".cl-svg")) svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const m = pinPoint("madurai");
      const d = pinPoint("dubai");
      const home = pinPoint("home");
      const mu = pinPoint("manipal");
      const sh = pinPoint("sharjah");
      el.querySelector("#cl-arc")?.setAttribute("d", curve(m, d, -0.22));
      el.querySelector("#cl-leg1")?.setAttribute("d", curve(home, mu, 0.18));
      el.querySelector("#cl-leg2")?.setAttribute("d", curve(mu, sh, -0.16));
      if (!cityReady) return;
      const unit = Math.min(w, h);
      drawDubai(cv, {
        ...coast(w),
        hubs: [
          { x: home.x, y: home.y, r: unit * 0.22, k: 0.75 },
          { x: sh.x, y: sh.y, r: unit * 0.14, k: 0.5 },
          { x: mu.x, y: mu.y, r: unit * 0.09, k: 0.35 },
        ],
      });
    };

    let raf = 0;
    const relayout = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layoutPaths);
    };
    layoutPaths();
    const ro = new ResizeObserver(relayout);
    ro.observe(stage);
    // Dubai is drawn only when the climb is near, in idle time, so it never slows the opening.
    whenNear(el)
      .then(() => whenIdle(600))
      .then(() => {
        cityReady = true;
        relayout();
      });

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    if (motionAllowed()) {
      // The climb's scene is built only as it approaches, so the opening stays light.
      whenNear(el, "250% 0px")
        .then(() => loadGsap())
        .then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;
        enterSceneMode();
        layoutPaths();

        const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
        const map = q(".cl-map");
        const city = q(".cl-city");
        const plane = q<SVGGElement>("#cl-plane");
        const tip = q<SVGCircleElement>("#cl-tip");
        const cards = ["home", "biotech", "bank"].map((c) => q(`[data-card="${c}"]`));
        const pins = { dubai: q('[data-pin="dubai"]'), manipal: q('[data-pin="manipal"]'), sharjah: q('[data-pin="sharjah"]') };

        const ctx = gsap.context(() => {
          // Each card grows out of its pin: its transform origin is the pin's position.
          const origins = () => {
            const pairs: [HTMLElement, HTMLElement][] = [
              [cards[0]!, pins.dubai],
              [cards[1]!, pins.manipal],
              [cards[2]!, pins.sharjah],
            ];
            for (const [card, pin] of pairs) {
              const c = card.getBoundingClientRect();
              const p = pin.getBoundingClientRect();
              gsap.set(card, { transformOrigin: `${p.left + p.width / 2 - c.left}px ${p.top + p.height / 2 - c.top}px` });
            }
            const d = pins.dubai.getBoundingClientRect();
            const m = map.getBoundingClientRect();
            gsap.set(map, { transformOrigin: `${d.left + d.width / 2 - m.left}px ${d.top + d.height / 2 - m.top}px` });
          };

          gsap.set(map, { autoAlpha: 1 });
          gsap.set(city, { autoAlpha: 0, scale: 1.3 });
          gsap.set(cards, { opacity: 0, scale: 0.15 });
          gsap.set(["#cl-arc", "#cl-leg1", "#cl-leg2"], { drawSVG: "0% 0%" });
          gsap.set(tip, { autoAlpha: 0 });
          origins();

          const alt = { ft: 2500 };
          setSceneStatus("climb", { phase: "CLIMBING", place: "ARABIAN SEA", altitude: alt.ft, seatbelt: true });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "+=400%",
              refreshPriority: 20,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onRefresh: () => {
                layoutPaths();
                origins();
              },
              onUpdate: (self) => {
                const p = self.progress;
                const done = p > 0.93;
                setSceneStatus("climb", {
                  phase: done ? "TOP OF CLIMB" : "CLIMBING",
                  place: p < 0.3 ? "ARABIAN SEA" : "OVER DUBAI",
                  altitude: alt.ft,
                  seatbelt: !done,
                });
              },
            },
          });

          tl.to("#cl-arc", { drawSVG: "0% 100%", duration: 3, ease: "aa.move" }, 0.4)
            .to(
              plane,
              { motionPath: { path: "#cl-arc", align: "#cl-arc", alignOrigin: [0.5, 0.5], autoRotate: 90 }, duration: 3, ease: "aa.move" },
              0.4,
            )
            .to(alt, { ft: 36000, duration: 9.3, ease: "power1.out" }, 0.4)
            .to(plane, { autoAlpha: 0, duration: 0.3 }, 3.4)
            .fromTo(pins.dubai, { scale: 1 }, { scale: 1.5, duration: 0.2, yoyo: true, repeat: 1, ease: "aa.move" }, 3.3)
            .to(cards[0]!, { opacity: 1, scale: 1, duration: 0.8, ease: "aa.enter" }, 3.5)
            .to(cards[0]!, { opacity: 0, scale: 0.97, duration: 0.4, ease: "aa.exit" }, 4.6)
            .to(map, { scale: 6, autoAlpha: 0, duration: 1.4, ease: "aa.move" }, 4.6)
            .to(city, { autoAlpha: 1, scale: 1, duration: 1.4, ease: "aa.move" }, 4.6)
            .set(tip, { autoAlpha: 1 }, 6.0)
            .to("#cl-leg1", { drawSVG: "0% 100%", duration: 1, ease: "aa.move" }, 6.0)
            .to(tip, { motionPath: { path: "#cl-leg1", align: "#cl-leg1", alignOrigin: [0.5, 0.5] }, duration: 1, ease: "aa.move" }, 6.0)
            .to(cards[1]!, { opacity: 1, scale: 1, duration: 0.8, ease: "aa.enter" }, 7.0)
            .to(cards[1]!, { opacity: 0, scale: 0.97, duration: 0.4, ease: "aa.exit" }, 8.0)
            .to("#cl-leg2", { drawSVG: "0% 100%", duration: 0.9, ease: "aa.move" }, 8.0)
            .to(tip, { motionPath: { path: "#cl-leg2", align: "#cl-leg2", alignOrigin: [0.5, 0.5] }, duration: 0.9, ease: "aa.move" }, 8.0)
            .to(cards[2]!, { opacity: 1, scale: 1, duration: 0.8, ease: "aa.enter" }, 8.9)
            .to({}, { duration: 0.8 }, 9.7);

          setAnchor("climb", () => tl.scrollTrigger?.start ?? 0);
        }, el);

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        cleanup = () => ctx.revert();
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cleanup?.();
    };
  }, []);

  return null;
}
