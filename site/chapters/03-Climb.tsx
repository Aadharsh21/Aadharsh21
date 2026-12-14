"use client";

/*
 * Chapter 3: the climb over Dubai (midnight).
 *
 * Scroll timeline (pinned for four screens, scrubbed, rewinds on the way back):
 *   0.4  the contrail draws the route from Madurai to Dubai, the jet riding its tip
 *   3.5  at Dubai, "Grew up in Dubai" unfolds from the pin
 *   4.6  the map falls away and Dubai at night comes up: the lit grid, the Palm, the Gulf
 *   6.0  the line runs to Manipal University Dubai; its card unfolds from that point
 *   8.0  then on to Sharjah and the Bank of Sharjah card, with the live rates phone
 *   9.7  top of climb: the seatbelt sign in the status pill switches off
 * Without scenes it is a still of Dubai at night with the three stops listed below it.
 */

import { useEffect, useRef } from "react";
import { chapterAttrs, dubai } from "@/content/profile";
import { BankPhone } from "@/components/BankPhone";
import { drawDubai } from "@/components/drawDubai";
import { setAnchor, setSceneStatus } from "@/motion/flightState";
import { enterSceneMode, loadGsap, motionAllowed, whenIdle, whenNear } from "@/motion/scenes";

const ROUTE_KM = "2,950 KM"; // great circle, Madurai (IXM) to Dubai (DXB)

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

export function Climb() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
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

  const [biotech, bank] = dubai.waypoints;

  return (
    <section ref={root} {...chapterAttrs("climb", true)} aria-labelledby="climb-h" className="climb">
      <div className="cl-stage">
        <div className="cl-map" aria-hidden="true">
          <svg className="cl-svg cl-graticule" preserveAspectRatio="none">
            <defs>
              <pattern id="cl-grid" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M80 0H0V80" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cl-grid)" />
          </svg>
          <svg className="cl-svg">
            <path id="cl-arc" className="cl-route" d="M0,0" />
            <g id="cl-plane">
              <path
                transform="translate(-12 -12)"
                fill="currentColor"
                className="cl-plane-icon"
                d="M12 1.8c.86 0 1.5 1.05 1.5 2.3v4.75l7.9 4.55v2.05l-7.9-2.3v4.6l2.3 1.7v1.75L12 20.15 8.2 21.2v-1.75l2.3-1.7v-4.6l-7.9 2.3v-2.05l7.9-4.55V4.1c0-1.25.64-2.3 1.5-2.3Z"
              />
            </g>
          </svg>
          <span className="cl-pin" data-pin="madurai">
            <i />
            <span className="cl-pin-label">
              MADURAI <em>IXM</em>
            </span>
          </span>
          <span className="cl-pin" data-pin="dubai">
            <i />
            <span className="cl-pin-label">
              DUBAI <em>DXB</em>
            </span>
          </span>
          <span className="cl-distance">{ROUTE_KM}</span>
        </div>

        <div className="cl-city" aria-hidden="true">
          <canvas ref={canvas} className="cl-city-canvas" />
          <svg className="cl-svg">
            <path id="cl-leg1" className="cl-route" d="M0,0" />
            <path id="cl-leg2" className="cl-route" d="M0,0" />
            <circle id="cl-tip" r="4" className="cl-tip" />
          </svg>
          <span className="cl-pin" data-pin="home">
            <i />
            <span className="cl-pin-label">DUBAI</span>
          </span>
          <span className="cl-pin" data-pin="manipal">
            <i />
            <span className="cl-pin-label">ACADEMIC CITY</span>
          </span>
          <span className="cl-pin" data-pin="sharjah">
            <i />
            <span className="cl-pin-label">SHARJAH</span>
          </span>
        </div>

        <div className="cl-cards">
          <article className="cl-card" data-card="home">
            <h2 id="climb-h" className="cl-card-title">
              {dubai.heading}
            </h2>
            <p>{dubai.school}</p>
            <p>{dubai.languages}</p>
          </article>
          <article className="cl-card" data-card="biotech">
            <h3 className="cl-card-title">{biotech.role}</h3>
            <p className="cl-card-org">
              {biotech.org}, {biotech.when}
            </p>
            <p>{biotech.text}</p>
          </article>
          <article className="cl-card cl-card-wide" data-card="bank">
            <div>
              <h3 className="cl-card-title">{bank.role}</h3>
              <p className="cl-card-org">
                {bank.org}, {bank.when}
              </p>
              <p>{bank.text}</p>
            </div>
            <BankPhone />
          </article>
        </div>
      </div>
    </section>
  );
}
