"use client";

/*
 * Plays one "Under the hood" diagram once, when it is more than half in view.
 * The diagram's markup is server-rendered in its finished state; this only builds a
 * timeline that starts from the beginning and ends exactly on that state.
 * Reduced motion: nothing runs, the finished diagram stays as it is.
 */

import { useEffect } from "react";
import { PC_TALL, PC_WIDE, RING, TREE, type PcGeo } from "./diagramGeo";
import { loadGsap, motionAllowed } from "@/motion/scenes";

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];
type Kind = "pc-w" | "pc-t" | "dht" | "pt";

function producerConsumer(gsap: Gsap, geo: PcGeo, tag: string) {
  const id = (k: string) => `pc${tag}-${k}`;
  const sel = (k: string) => `#${id(k)}`;
  const center = (r: { x: number; y: number }) => ({ x: r.x + geo.box.w / 2, y: r.y + geo.box.h / 2 });
  const slotC = geo.slots.map((sl) => ({ x: sl.x + 22, y: sl.y + 22 }));
  const set = (k: string, v: string) => () => {
    const t = document.getElementById(id(k));
    if (t) t.textContent = v;
  };
  const from = (r: { x: number; y: number }, slot: number) => {
    const c = center(r);
    return { x: c.x - slotC[slot]!.x, y: c.y - slotC[slot]!.y };
  };
  const tl = gsap.timeline({ defaults: { ease: "aa.move" } });
  tl.set(`.${id("item")}`, { opacity: 0 }).call(set("empty", "5")).call(set("full", "0"));
  // A producer waits on empty, takes the mutex, writes, releases it, and posts full.
  const produce = (item: number, producer: number, empty: string, full: string, at: number) => {
    tl.fromTo(sel(`i${item}`), { opacity: 0 }, { opacity: 1, duration: 0.15 }, at)
      .from(sel(`i${item}`), { ...from(geo.producers[producer]!, item - 1), duration: 0.5 }, at)
      .to(sel("mutex-box"), { opacity: 1, duration: 0.1 }, at)
      .call(set("mutex", "0"), [], at)
      .call(set("empty", empty), [], at)
      .call(set("full", full), [], at + 0.5)
      .call(set("mutex", "1"), [], at + 0.5)
      .to(sel("mutex-box"), { opacity: 0.55, duration: 0.15 }, at + 0.5);
  };
  produce(1, 0, "4", "1", 0.3);
  produce(2, 1, "3", "2", 1.1);
  produce(3, 0, "2", "3", 1.9);
  // A consumer takes the first item: full goes down, empty goes up
  const c = center(geo.consumers[0]!);
  tl.to(sel("i1"), { x: c.x - slotC[0]!.x, y: c.y - slotC[0]!.y, opacity: 0, duration: 0.55 }, 2.8)
    .call(set("full", "2"), [], 2.8)
    .call(set("empty", "3"), [], 3.3);
  return tl;
}

function dht(gsap: Gsap) {
  const tl = gsap.timeline({ defaults: { ease: "aa.move" } });
  tl.set("#dht-msg", { x: RING[0]!.x - 320, y: RING[0]!.y - 136 })
    .set(".dht-peer", { attr: { "data-on": "false" } })
    .set("#dht-peer-0", { attr: { "data-on": "true" } })
    .set("#dht-found", { opacity: 0 });
  [1, 2, 3].forEach((h, i) => {
    const at = 0.35 + i * 0.6;
    tl.to("#dht-msg", { x: RING[h]!.x - 320, y: RING[h]!.y - 136, duration: 0.45 }, at).set(
      `#dht-peer-${h}`,
      { attr: { "data-on": "true" } },
      at + 0.45,
    );
  });
  tl.to("#dht-found", { opacity: 1, duration: 0.3 }, 0.35 + 3 * 0.6);
  return tl;
}

function parseTree(gsap: Gsap) {
  const tl = gsap.timeline({ defaults: { ease: "aa.enter" } });
  tl.from(".pt-token", { opacity: 0, y: -8, duration: 0.3, stagger: 0.06 }, 0);
  // Pre-order, as a recursive-descent parser visits them
  TREE.forEach((n, i) => {
    const at = 0.7 + i * 0.28;
    if (n.parent) tl.from(`#pt-edge-${n.id}`, { drawSVG: "0% 0%", duration: 0.25, ease: "aa.move" }, at - 0.12);
    tl.from(`#pt-node-${n.id}`, { opacity: 0, scale: 0.9, transformOrigin: "50% 50%", duration: 0.3 }, at);
  });
  // Type checking and inference: types settle bottom up
  [...TREE].reverse().forEach((n, i) =>
    tl.from(`#pt-type-${n.id}`, { opacity: 0, y: 4, duration: 0.2 }, 0.7 + TREE.length * 0.28 + 0.2 + i * 0.1),
  );
  return tl;
}

export function DiagramPlayer({ kind }: { kind: Kind }) {
  useEffect(() => {
    const el = document.querySelector<SVGSVGElement>(`[data-diagram="${kind}"]`);
    if (!el || !motionAllowed()) return;
    let tl: gsap.core.Timeline | null = null;
    let io: IntersectionObserver | null = null;
    let dead = false;
    loadGsap().then(({ gsap }) => {
      if (dead) return;
      tl = (
        kind === "pc-w"
          ? producerConsumer(gsap, PC_WIDE, "w")
          : kind === "pc-t"
            ? producerConsumer(gsap, PC_TALL, "t")
            : kind === "dht"
              ? dht(gsap)
              : parseTree(gsap)
      ).pause(0);
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            tl?.play();
            io?.disconnect();
          }
        },
        { threshold: 0.55 },
      );
      io.observe(el);
    });
    return () => {
      dead = true;
      io?.disconnect();
      tl?.progress(1).kill();
    };
  }, [kind]);
  return null;
}
