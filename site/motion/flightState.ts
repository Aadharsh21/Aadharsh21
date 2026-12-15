/*
 * The flight's live state: what the status pill shows and where the route menu jumps.
 * Plain module state with subscribers, so the pill can update its text every frame
 * without re-rendering React.
 */

export type FlightStatus = {
  chapter: string;
  phase: string;
  place: string;
  altitude: number;
  seatbelt: boolean;
};

type Listener = (s: FlightStatus) => void;

let status: FlightStatus = { chapter: "departures", phase: "AT GATE", place: "MADURAI", altitude: 0, seatbelt: true };
const listeners = new Set<Listener>();

/** Scene chapters publish their own phase and altitude while they are on screen. */
const sceneStatus = new Map<string, Partial<FlightStatus>>();

/** Where each chapter starts, for the route menu. Scenes register a function that knows their pinned position. */
const anchors = new Map<string, () => number>();

export function getStatus() {
  return status;
}

export function subscribe(fn: Listener) {
  listeners.add(fn);
  fn(status);
  return () => {
    listeners.delete(fn);
  };
}

export function setStatus(next: Partial<FlightStatus>) {
  let changed = false;
  for (const k of Object.keys(next) as (keyof FlightStatus)[]) {
    if (status[k] !== next[k]) changed = true;
  }
  if (!changed) return;
  status = { ...status, ...next };
  listeners.forEach((fn) => fn(status));
}

export function setSceneStatus(chapter: string, s: Partial<FlightStatus>) {
  sceneStatus.set(chapter, { ...(sceneStatus.get(chapter) ?? {}), ...s });
  if (status.chapter === chapter) setStatus(s);
}

export function getSceneStatus(chapter: string) {
  return sceneStatus.get(chapter);
}

export function setAnchor(chapter: string, fn: () => number) {
  anchors.set(chapter, fn);
}

export function anchorOf(chapter: string): number | null {
  const fn = anchors.get(chapter);
  if (fn) return fn();
  const el = document.getElementById(chapter);
  return el ? el.getBoundingClientRect().top + window.scrollY : null;
}

export function formatAltitude(ft: number) {
  const rounded = Math.max(0, Math.round(ft / 100) * 100);
  return `${rounded.toLocaleString("en-US")} FT`;
}

/**
 * Where an id lives right now: a chapter's registered anchor (pinned scenes know their own
 * start), else the element's top, less the top bar.
 */
function targetY(id: string): number | null {
  const fn = anchors.get(id);
  if (fn) return fn();
  const el = document.getElementById(id);
  if (!el) return null;
  return el.getBoundingClientRect().top + window.scrollY - (id.startsWith("p-") ? 72 : 0);
}

let settleTimers: number[] = [];

/**
 * Fly to a chapter or any element id. Scenes between here and there set themselves up as the
 * page passes them and can move the target, so the jump checks again a few times as they
 * settle and corrects itself. With Lenis (desktop) the flight is smooth; on touch, where a
 * re-measure would cancel a native smooth scroll, it is an instant jump.
 */
export function flyTo(id: string) {
  const y = targetY(id);
  if (y == null) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
  const go = (to: number, smooth: boolean) => {
    if (lenis && !reduce) lenis.scrollTo(to, smooth ? { duration: 1.2 } : { immediate: true });
    else window.scrollTo({ top: to, behavior: "instant" as ScrollBehavior });
  };
  settleTimers.forEach(clearTimeout);
  go(y, true);
  const correct = () => {
    const now = targetY(id);
    if (now != null && Math.abs(now - window.scrollY) > 4) go(now, false);
  };
  // after the smooth flight (desktop) or right away (touch), then as late scenes settle
  const base = lenis && !reduce ? 1300 : 0;
  settleTimers = [base + 120, base + 500, base + 1100, base + 2000].map((t) => window.setTimeout(correct, t));
  // a visitor who scrolls in the meantime takes over
  const cancel = () => {
    settleTimers.forEach(clearTimeout);
    settleTimers = [];
  };
  window.setTimeout(() => {
    window.addEventListener("wheel", cancel, { once: true, passive: true });
    window.addEventListener("touchstart", cancel, { once: true, passive: true });
    window.addEventListener("keydown", cancel, { once: true });
  }, 50);
}
