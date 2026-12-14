"use client";

/*
 * Behaviour for chapter 5 (markup in 05-Manifest.tsx). Nothing pins. Each demo is scrubbed
 * by its own scroll range: it starts as the frame enters from below and lands on the
 * server-rendered finished state once the whole frame is in view, so a reader who stops
 * there sees the whole story. The contrail drops into each frame first.
 * Reduced motion and no script: the finished demos, as served.
 */

import { useEffect } from "react";
import { loadGsap, motionAllowed, whenNear } from "@/motion/scenes";

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];
type TL = ReturnType<Gsap["timeline"]>;

const all = (root: Element, s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));
const one = (root: Element, s: string) => root.querySelector<HTMLElement>(s)!;

/**
 * A staggered entrance as one tween per element. A single staggered from() in a scrubbed
 * timeline only applies its starting state to the first element, so later ones would show
 * before their turn.
 */
function fromEach(tl: TL, els: Element[], vars: Record<string, unknown>, at: number, step: number) {
  els.forEach((el, i) => tl.from(el, { ...vars }, at + i * step));
  return tl;
}

/** Fades the visible status label from one to the next, reversibly. */
function crossfade(tl: TL, from: Element, to: Element, at: number) {
  tl.to(from, { opacity: 0, duration: 0.25 }, at).to(to, { opacity: 1, duration: 0.25 }, at);
}

function mutagate(gsap: Gsap, fig: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: "aa.enter", duration: 0.6 } });
  const steps = all(fig, ".mg-step");
  const [s0, s1, s2] = all(fig, ".mg-s");
  tl.fromTo(s0!, { opacity: 1 }, { opacity: 1, duration: 0.01 }, 0)
    .fromTo(s1!, { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0)
    .fromTo(s2!, { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0)
    .from(steps[0]!, { opacity: 0, y: 14 }, 0.1)
    .from(one(fig, ".mg-add"), { backgroundColor: "rgba(0,0,0,0)", duration: 0.4 }, 0.55);
  crossfade(tl, s0!, s1!, 1.0);
  tl.from(steps[1]!, { opacity: 0, y: 14 }, 1.0).from(steps[2]!, { opacity: 0, y: 14 }, 1.7);
  tl.from(one(fig, ".mg-pass"), { opacity: 0, scale: 0.96, transformOrigin: "0% 50%", duration: 0.4 }, 2.3);
  crossfade(tl, s1!, s2!, 2.3);
  return tl;
}

function reflex(gsap: Gsap, fig: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: "aa.enter", duration: 0.5 } });
  const cmd = one(fig, ".rx-cmd");
  const full = cmd.dataset.full ?? cmd.textContent ?? "";
  const typed = { n: 0 };
  cmd.textContent = "";
  tl.fromTo(
    typed,
    { n: 0 },
    {
      n: full.length,
      duration: 1.1,
      ease: "none",
      onUpdate: () => {
        cmd.textContent = full.slice(0, Math.round(typed.n));
      },
    },
    0,
  );
  tl.from(one(fig, ".rx-meter"), { opacity: 0, y: 10 }, 0.2);
  fromEach(tl, all(fig, ".rx-out"), { opacity: 0, x: -8 }, 1.2, 0.3);
  fromEach(tl, all(fig, ".rx-eval .bar"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.7, ease: "aa.move" }, 2.0, 0.25);
  fromEach(tl, all(fig, ".rx-eval .bar-value"), { opacity: 0, duration: 0.3 }, 2.4, 0.25);
  return tl;
}

function stealz(gsap: Gsap, fig: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: "aa.enter", duration: 0.45 } });
  const win = one(fig, '[data-row="b"]');
  const lose = one(fig, '[data-row="a"]');
  // The served order is the verdict (lowest total first). Before the math, the lower
  // sticker price sits on top, so the two rows start swapped.
  const gap = () => lose.offsetTop - win.offsetTop;
  tl.fromTo(win, { y: () => gap() }, { y: () => gap(), duration: 0.01 }, 0).fromTo(
    lose,
    { y: () => -gap() },
    { y: () => -gap(), duration: 0.01 },
    0,
  );
  fromEach(tl, all(fig, ".sz-ship"), { opacity: 0, y: 6 }, 0.2, 0.15);
  fromEach(tl, all(fig, ".sz-taxv"), { opacity: 0, y: 6 }, 0.65, 0.15);
  all(fig, ".sz-total").forEach((el, i) => {
    const value = Number(el.dataset.value);
    const c = { v: 0 };
    tl.fromTo(
      c,
      { v: value * 0.6 },
      {
        v: value,
        duration: 0.6,
        ease: "aa.enter",
        onUpdate: () => {
          el.textContent = `$${c.v.toFixed(2)}`;
        },
      },
      1.1 + i * 0.15,
    ).from(el, { opacity: 0, duration: 0.2 }, 1.1 + i * 0.15);
  });
  tl.to([win, lose], { y: 0, duration: 0.7, ease: "aa.move" }, 1.95)
    .from(one(fig, ".sz-badge"), { opacity: 0, scale: 0.85, transformOrigin: "0% 50%", duration: 0.3 }, 2.55)
    .from(one(fig, ".sz-verdict"), { opacity: 0, y: 8 }, 2.6);
  return tl;
}

function keepers(gsap: Gsap, fig: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: "aa.enter", duration: 0.45 } });
  const frames = all(fig, ".kp-frame");
  fromEach(tl, frames, { opacity: 0, x: -18 }, 0, 0.08);
  frames.forEach((f, i) => {
    const at = 0.6 + i * 0.28;
    tl.fromTo(one(f, ".kp-scan"), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.3, ease: "aa.move" }, at)
      .to(one(f, ".kp-scan"), { opacity: 0, duration: 0.15 }, at + 0.3)
      .from(one(f, ".kp-verdict"), { opacity: 0, y: 6, duration: 0.3 }, at + 0.3);
    if (f.dataset.keep === "false") tl.from(one(f, ".kp-img"), { opacity: 1, duration: 0.3 }, at + 0.35);
  });
  tl.from(one(fig, ".kp-count"), { opacity: 0, duration: 0.3 }, 2.1);
  return tl;
}

function whoknows(gsap: Gsap, fig: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: "aa.move", duration: 0.45 } });
  tl.from(one(fig, ".wk-q"), { opacity: 0, y: 10, ease: "aa.enter" }, 0);
  // Both layouts get the same story; CSS shows one of them.
  all(fig, ".wk-graph").forEach((g) => {
    const c = (id: string) => g.querySelector<SVGCircleElement>(`[data-node="${id}"] circle`)!;
    const pos = (id: string) => ({ x: c(id).cx.baseVal.value, y: c(id).cy.baseVal.value });
    const home = pos("infra");
    const to = (id: string) => ({ x: pos(id).x - home.x, y: pos(id).y - home.y });
    const msg = g.querySelector(".wk-msg")!;
    tl.fromTo(msg, { ...to("you"), opacity: 0 }, { ...to("you"), opacity: 1, duration: 0.2 }, 0.3)
      .to(msg, to("design"), 0.55)
      .from(g.querySelector('[data-tag="design"]'), { opacity: 0, duration: 0.25, ease: "aa.enter" }, 1.0)
      .to(msg, { x: 0, y: 0 }, 1.35)
      .from(g.querySelector('[data-node="infra"] .wk-ring'), { opacity: 0, duration: 0.25, ease: "aa.enter" }, 1.8)
      .from(g.querySelector('[data-tag="infra"]'), { opacity: 0, duration: 0.25, ease: "aa.enter" }, 1.8)
      .to(msg, { opacity: 0, duration: 0.15 }, 1.85)
      .from(g.querySelector(".wk-answer"), { drawSVG: "0% 0%", duration: 0.6 }, 1.9)
      .from(g.querySelector(".wk-answer-label"), { opacity: 0, duration: 0.25, ease: "aa.enter" }, 2.3);
  });
  fromEach(tl, all(fig, ".wk-eval .bar"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.7 }, 2.3, 0.25);
  fromEach(tl, all(fig, ".wk-eval .bar-value"), { opacity: 0, duration: 0.3, ease: "aa.enter" }, 2.7, 0.25);
  return tl;
}

const BUILD: Record<string, (g: Gsap, f: HTMLElement) => TL> = { mutagate, reflex, stealz, keepers, whoknows };

export function ManifestScene() {
  useEffect(() => {
    const el = document.getElementById("manifest");
    if (!el || !motionAllowed()) return;
    let dead = false;
    let cleanup: (() => void) | undefined;
    whenNear(el, "200% 0px")
      .then(() => loadGsap())
      .then(({ gsap, ScrollTrigger }) => {
        if (dead) return;
        const ctx = gsap.context(() => {
          // The heading settles in as the daylight thins to cloud white.
          gsap.from([one(el, ".pm-title"), one(el, ".pm-lede"), one(el, ".pm-index")], {
            opacity: 0,
            y: 24,
            stagger: 0.08,
            duration: 0.8,
            ease: "aa.enter",
            scrollTrigger: { trigger: one(el, ".pm-head"), start: "top 80%", once: true, refreshPriority: -1 },
          });

          all(el, ".pm-demo").forEach((fig) => {
            const build = BUILD[fig.dataset.demo ?? ""];
            if (!build) return;
            const tl = gsap.timeline();
            tl.from(one(fig, ".pm-drop"), { scaleY: 0, transformOrigin: "50% 0%", duration: 0.35, ease: "aa.move" }, 0)
              .from(one(fig, ".pm-frame"), { opacity: 0, y: 28, duration: 0.5, ease: "aa.enter" }, 0.2)
              .add(build(gsap, fig), 0.55);
            ScrollTrigger.create({
              trigger: fig,
              start: "top 92%",
              // finished once the whole frame is comfortably in view
              end: () => `+=${Math.max(fig.offsetHeight - window.innerHeight * 0.12, window.innerHeight * 0.45)}`,
              scrub: 0.5,
              animation: tl,
              invalidateOnRefresh: true,
              refreshPriority: -1,
            });
          });
        }, el);
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        cleanup = () => ctx.revert();
      });
    return () => {
      dead = true;
      cleanup?.();
    };
  }, []);
  return null;
}
