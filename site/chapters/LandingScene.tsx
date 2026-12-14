"use client";

/*
 * Behaviour for chapter 9 (markup in 09-Landing.tsx).
 *
 * The stage pins for a little over a screen and scrubs the landing. On capable devices the
 * 3D jet (jet/jet3d.ts) is fetched only when this chapter is near; on others the drawn jet
 * flies the same path. At touchdown the arrivals board flips to ARRIVED with the visitor's
 * local time, and phones that support it give one short haptic tap. Scrolling back up past
 * touchdown sets the board back to LANDING without a flip.
 * Reduced motion: nothing pins; the drawn, finished frame stays, board on ARRIVED.
 */

import { useEffect } from "react";
import { runFlaps, setFlapText } from "@/components/flapEngine";
import { padFlap } from "@/components/SplitFlap";
import { setAnchor, setSceneStatus } from "@/motion/flightState";
import { enterSceneMode, loadGsap, motionAllowed, whenNear } from "@/motion/scenes";

const TOUCHDOWN = 0.62; // keep in step with jet3d.ts

function canRun3D() {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return false;
    if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
    if ((nav.hardwareConcurrency ?? 8) < 4) return false;
    const gl = document.createElement("canvas").getContext("webgl2");
    return !!gl;
  } catch {
    return false;
  }
}

const clock = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function LandingScene() {
  useEffect(() => {
    const el = document.getElementById("landing");
    const stage = el?.querySelector<HTMLElement>("[data-stage]");
    if (!el || !stage) return;
    const contact = el.querySelector<HTMLElement>(".ld-contact");
    if (contact) setAnchor("landing", () => contact.getBoundingClientRect().top + window.scrollY - 64);

    /* ---- The stub tears off as the download starts ---- */
    const stub = el.querySelector<HTMLElement>("[data-stub]");
    const onStub = () => {
      if (!stub || !motionAllowed()) return;
      stub.animate(
        [
          { transform: "translate(0,0) rotate(0deg)" },
          { transform: "translate(6px,-2px) rotate(3deg)", offset: 0.35 },
          { transform: "translate(0,0) rotate(0deg)" },
        ],
        { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    };
    stub?.addEventListener("click", onStub);

    const row0 = el.querySelector<HTMLElement>(".ld-email-row");
    const lightsIo = new IntersectionObserver(([e]) => row0?.classList.toggle("ld-lights-on", !!e?.isIntersecting));
    if (row0) lightsIo.observe(row0);

    if (!motionAllowed())
      return () => {
        lightsIo.disconnect();
        stub?.removeEventListener("click", onStub);
      };

    let dead = false;
    let cleanup: (() => void) | undefined;
    const field = (k: string) => el.querySelector<HTMLElement>(`[data-field="arr-${k}"]`)!;
    const row = el.querySelector<HTMLElement>("[data-arrived-row]");
    let arrived = true;
    let stopFlaps: (() => void) | undefined;
    const setLanding = () => {
      stopFlaps?.();
      setFlapText(field("status"), padFlap("LANDING", 9));
      setFlapText(field("time"), padFlap("--:--", 8));
      row?.classList.remove("is-boarding");
      arrived = false;
    };
    const setArrived = (flip: boolean) => {
      arrived = true;
      const time = padFlap(clock(), 8);
      if (!flip) {
        setFlapText(field("status"), padFlap("ARRIVED", 9));
        setFlapText(field("time"), time);
        row?.classList.add("is-boarding");
        return;
      }
      let settled = 0;
      stopFlaps = runFlaps(
        [
          { el: field("time"), from: padFlap("--:--", 8), to: time, startAt: 0, flips: 3 },
          {
            el: field("status"),
            from: padFlap("LANDING", 9),
            to: padFlap("ARRIVED", 9),
            startAt: 60,
            flips: 4,
            onSettle: () => {
              settled += 1;
              if (settled >= 1) row?.classList.add("is-boarding");
            },
          },
        ],
        { flipMs: 80, staggerMs: 24, reduced: false },
      );
      try {
        navigator.vibrate?.(12);
      } catch {
        /* not allowed before the visitor has tapped the page; that's fine */
      }
    };

    whenNear(el, "250% 0px")
      .then(() => loadGsap())
      .then(async ({ gsap, ScrollTrigger }) => {
        if (dead) return;
        enterSceneMode();
        el.classList.add("ld-scene");
        setLanding();

        // The 3D jet, when the device can carry it
        let jet: import("@/jet/jet3d").LandingScene | null = null;
        const canvas = stage.querySelector<HTMLCanvasElement>(".ld-canvas")!;
        if (canRun3D()) {
          try {
            const mod = await import("@/jet/jet3d");
            if (dead) return;
            jet = mod.createLandingScene(canvas);
            el.classList.add("ld-3d");
          } catch {
            jet = null;
          }
        }

        const drawn = stage.querySelector<HTMLElement>(".ld-drawn-jet")!;
        const ctx = gsap.context(() => {
          const tl = gsap.timeline({ defaults: { ease: "none" } });
          // the drawn jet flies the same path when there is no 3D
          if (!jet) {
            tl.fromTo(
              drawn,
              { yPercent: -260, scale: 0.35, opacity: 0.4 },
              { yPercent: 0, scale: 1, opacity: 1, duration: TOUCHDOWN, ease: "power1.inOut" },
              0,
            ).to(drawn, { yPercent: 6, scale: 1.05, duration: 1 - TOUCHDOWN, ease: "power2.out" }, TOUCHDOWN);
          } else {
            tl.to({}, { duration: 1 }, 0);
          }
          // driven by the timeline, so the jet and the board follow the smoothed scroll
          tl.eventCallback("onUpdate", () => {
            const p = tl.progress();
            jet?.setProgress(p);
            const alt = p < TOUCHDOWN ? Math.round((1 - p / TOUCHDOWN) * 3000) : 0;
            setSceneStatus("landing", {
              phase: p < TOUCHDOWN ? "LANDING" : "ARRIVED",
              place: "YOUR TEAM",
              altitude: alt,
              seatbelt: true,
            });
            if (p >= TOUCHDOWN && !arrived) setArrived(lastP < TOUCHDOWN && p - lastP < 0.2);
            else if (p < TOUCHDOWN && arrived) setLanding();
            lastP = p;
          });
          let lastP = 0;
          const st = ScrollTrigger.create({
            trigger: stage,
            pin: true,
            start: "top top",
            end: "+=120%",
            scrub: 0.5,
            animation: tl,
            refreshPriority: 1,
          });
          jet?.setProgress(st.progress);
        }, el);

        // damped pointer tilt, fine pointers only
        const fine = window.matchMedia("(pointer: fine)").matches;
        const onMove = (e: PointerEvent) => {
          const r = stage.getBoundingClientRect();
          jet?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
        };
        const onLeave = () => jet?.setPointer(0, 0);
        if (fine && jet) {
          stage.addEventListener("pointermove", onMove);
          stage.addEventListener("pointerleave", onLeave);
        }
        const ro = new ResizeObserver(() => jet?.resize());
        ro.observe(stage);
        const io = new IntersectionObserver(([e]) => jet?.setVisible(!!e?.isIntersecting));
        io.observe(stage);

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        cleanup = () => {
          ctx.revert();
          ro.disconnect();
          io.disconnect();
          stage.removeEventListener("pointermove", onMove);
          stage.removeEventListener("pointerleave", onLeave);
          jet?.dispose();
          el.classList.remove("ld-scene", "ld-3d");
        };
      });

    return () => {
      dead = true;
      cleanup?.();
      stopFlaps?.();
      lightsIo.disconnect();
      stub?.removeEventListener("click", onStub);
    };
  }, []);
  return null;
}
