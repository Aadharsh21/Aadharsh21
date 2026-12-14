/*
 * One animation loop for every split-flap field on a board.
 * Each frame writes a scale to the leaves that are moving and four characters
 * when a tile steps, so a 185-tile cascade stays cheap on a phone.
 */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomGlyph = () => GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));

type TileParts = {
  top: Text;
  bottom: Text;
  front: Text;
  back: Text;
  frontLeaf: HTMLElement;
  backLeaf: HTMLElement;
};

export type FlapField = {
  el: HTMLElement;
  to: string;
  from: string;
  startAt: number;
  flips: number;
  onSettle?: () => void;
};

type TilePlan = {
  parts: TileParts;
  sequence: string[];
  from: string;
  to: string;
  start: number;
  step: number;
  done: boolean;
  /** last written scale per leaf, to skip redundant style writes */
  f: number;
  b: number;
};

// Leaves fold with scaleY: a 2D transform, so no compositor layer per tile is created
// and destroyed on every flip. Front leaf folds down (exit curve), back leaf drops in (enter curve).
const easeIn = (t: number) => t * t * t; // close to cubic-bezier(0.7, 0, 0.84, 0)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4); // close to cubic-bezier(0.16, 1, 0.3, 1)

const cache = new WeakMap<Element, TileParts>();

function textNode(el: HTMLElement): Text {
  const first = el.firstChild;
  if (first && first.nodeType === Node.TEXT_NODE) return first as Text;
  const t = document.createTextNode(el.textContent ?? " ");
  el.replaceChildren(t);
  return t;
}

function leaf(kind: "front" | "back"): [HTMLElement, Text] {
  const outer = document.createElement("span");
  outer.className = `flap-leaf flap-leaf--${kind}`;
  const inner = document.createElement("span");
  inner.className = "flap-char";
  const t = document.createTextNode(" ");
  inner.append(t);
  outer.append(inner);
  return [outer, t];
}

/** Tile parts, with the two moving leaves added on first use. */
function partsOf(tile: Element): TileParts | null {
  const hit = cache.get(tile);
  if (hit) return hit;
  const chars = tile.querySelectorAll<HTMLElement>(".flap-half > .flap-char");
  if (chars.length < 2) return null;
  const [frontLeaf, front] = leaf("front");
  const [backLeaf, back] = leaf("back");
  tile.append(frontLeaf, backLeaf);
  const parts = { top: textNode(chars[0]!), bottom: textNode(chars[1]!), front, back, frontLeaf, backLeaf };
  cache.set(tile, parts);
  return parts;
}

function setStill(p: TileParts, c: string) {
  p.top.nodeValue = c;
  p.bottom.nodeValue = c;
  p.front.nodeValue = c;
  p.back.nodeValue = c;
  p.frontLeaf.style.transform = "scaleY(0)";
  p.backLeaf.style.transform = "scaleY(0)";
}

/** Show `text` on a field immediately (used for the blank board before the cascade). */
export function setFlapText(el: HTMLElement, text: string) {
  el.querySelectorAll(".flap-tile").forEach((tile, i) => {
    const p = partsOf(tile);
    if (p) setStill(p, text[i] ?? " ");
  });
}

export function runFlaps(fields: FlapField[], opts: { flipMs: number; staggerMs: number; reduced: boolean }) {
  const { flipMs, staggerMs, reduced } = opts;
  const plans: { field: FlapField; tiles: TilePlan[]; settled: boolean }[] = [];

  for (const field of fields) {
    const tiles: TilePlan[] = [];
    const nodes = field.el.querySelectorAll(".flap-tile");
    let offset = field.startAt;
    let gap = staggerMs;
    nodes.forEach((tile, i) => {
      const parts = partsOf(tile);
      const from = field.from[i] ?? " ";
      const to = field.to[i] ?? " ";
      if (parts && from !== to && !reduced) {
        const count = to === " " ? 1 : field.flips + (i % 3 === 1 ? 1 : 0);
        const sequence = Array.from({ length: count }, randomGlyph);
        sequence.push(to);
        tiles.push({ parts, sequence, from, to, start: offset, step: -1, done: false, f: -1, b: -1 });
      } else if (parts) {
        setStill(parts, to);
      }
      offset += gap;
      gap = Math.max(staggerMs * 0.55, gap * 0.94); // shrinking gaps read as a wave
    });
    plans.push({ field, tiles, settled: false });
  }

  if (reduced) {
    plans.forEach((p) => p.field.onSettle?.());
    return () => {};
  }

  let raf = 0;
  let cancelled = false;
  const began = performance.now();

  const tick = (now: number) => {
    if (cancelled) return;
    const elapsed = now - began;
    let running = false;

    for (const plan of plans) {
      let fieldRunning = false;
      for (const t of plan.tiles) {
        if (t.done) continue;
        const local = elapsed - t.start;
        if (local < 0) {
          fieldRunning = true;
          continue;
        }
        const step = Math.floor(local / flipMs);
        if (step < t.sequence.length) {
          fieldRunning = true;
          const p = t.parts;
          if (step !== t.step) {
            t.step = step;
            const current = step === 0 ? t.from : (t.sequence[step - 1] ?? " ");
            const next = t.sequence[step] ?? " ";
            p.top.nodeValue = next;
            p.bottom.nodeValue = current;
            p.front.nodeValue = current;
            p.back.nodeValue = next;
          }
          const k = (local - step * flipMs) / flipMs;
          const f = k < 0.5 ? Math.round((1 - easeIn(k * 2)) * 100) / 100 : 0;
          const b = k < 0.5 ? 0 : Math.round(easeOut((k - 0.5) * 2) * 100) / 100;
          if (f !== t.f) {
            t.f = f;
            p.frontLeaf.style.transform = `scaleY(${f})`;
          }
          if (b !== t.b) {
            t.b = b;
            p.backLeaf.style.transform = `scaleY(${b})`;
          }
        } else {
          t.done = true;
          setStill(t.parts, t.to);
        }
      }
      if (!fieldRunning && !plan.settled) {
        plan.settled = true;
        plan.field.onSettle?.();
      }
      running ||= fieldRunning;
    }

    if (running) raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    for (const plan of plans) for (const t of plan.tiles) setStill(t.parts, t.to);
  };
}
