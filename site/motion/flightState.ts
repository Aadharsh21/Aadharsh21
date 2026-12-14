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

/** Smoothly scroll to a chapter, through Lenis when it is running. */
export function flyTo(chapter: string) {
  const y = anchorOf(chapter);
  if (y == null) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
  if (lenis && !reduce) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}
