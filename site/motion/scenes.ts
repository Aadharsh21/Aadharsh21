"use client";

/*
 * Scenes load GSAP after the first paint, so the opening screen never waits for it.
 * Pinned, scrubbed scenes run only with motion allowed; with reduced motion the
 * chapters stay as plain sections (html.scenes is never set).
 */

type GsapModule = typeof import("./gsap");

let loading: Promise<GsapModule> | null = null;

/** Run after the page has settled: the first paint and the board's opening come first. */
export function whenIdle(timeout = 1200): Promise<void> {
  return new Promise((resolve) => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout });
    else setTimeout(resolve, 200);
  });
}

/** Resolves when the element comes within a screen or two of the viewport. */
export function whenNear(el: Element, margin = "150% 0px"): Promise<void> {
  return new Promise((resolve) => {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          resolve();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
  });
}

/** The visitor's first sign of moving on (scroll, wheel, touch, key), or a few quiet seconds. */
export function whenIntent(fallbackMs = 3000): Promise<void> {
  return new Promise((resolve) => {
    const events = ["wheel", "touchstart", "keydown", "scroll", "pointerdown"] as const;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      events.forEach((e) => window.removeEventListener(e, go));
      clearTimeout(t);
      resolve();
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
    const t = setTimeout(() => whenIdle(2000).then(go), fallbackMs);
    if (window.scrollY > 0) go();
  });
}

/**
 * Content that opens in place ("See all courses", a tool's "used in" line) makes the page
 * taller, which would leave every pinned scene below it measuring from the old layout.
 * When the page height changes and settles, the scenes re-measure. A refresh that itself
 * changes nothing does not trigger another.
 */
function watchHeight(st: GsapModule["ScrollTrigger"]) {
  let last = document.body.scrollHeight;
  let t = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - last) < 2) return;
      refreshWhenIdle(st);
      last = document.body.scrollHeight;
    }, 160);
  });
  ro.observe(document.body);
  st.addEventListener("refresh", () => (last = document.body.scrollHeight));
}

let lastScroll = 0;
if (typeof window !== "undefined")
  window.addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });

/**
 * Re-measure every scene, but only once scrolling pauses: a refresh resets the scroll position
 * internally, which would cut a fling or a jump short.
 */
export function refreshWhenIdle(st: GsapModule["ScrollTrigger"]) {
  st.sort();
  const attempt = () => {
    if (performance.now() - lastScroll < 140) window.setTimeout(attempt, 160);
    else st.refresh();
  };
  attempt();
}

export function loadGsap(): Promise<GsapModule> {
  if (!loading) {
    loading = whenIntent().then(() => import("./gsap")).then((m) => {
      m.registerGsap();
      m.ScrollTrigger.config({ ignoreMobileResize: true });
      watchHeight(m.ScrollTrigger);
      return m;
    });
  }
  return loading;
}

export function motionAllowed() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Marks the page as running scroll scenes. CSS switches chapters from plain sections to stages. */
export function enterSceneMode() {
  document.documentElement.classList.add("scenes");
}

export function leaveSceneMode() {
  document.documentElement.classList.remove("scenes");
}

/** A deterministic random generator, so drawn cities look the same on every visit. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
