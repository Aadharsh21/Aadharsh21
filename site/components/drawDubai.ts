/*
 * Dubai from above at night, drawn once into a canvas: the dark Gulf to the north west,
 * the coast lit end to end, a street grid running parallel to the shore that thins out
 * into the desert, one bright arterial road, and the Palm out in the water.
 * Not a map: an impression drawn with the site palette.
 */

import { seeded } from "@/motion/scenes";

const CLOUD = [244, 247, 251];
const TAXI_NIGHT = [143, 176, 255];
const SKY = [90, 169, 255];
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export type CityGeometry = {
  /** Coast passes through (0, c0*h) and (w, c1*h) */
  c0: number;
  c1: number;
  /** Where the city is densest: downtown, Sharjah, Academic City (px) */
  hubs: { x: number; y: number; r: number; k: number }[];
};

export function drawDubai(canvas: HTMLCanvasElement, geo: CityGeometry) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const rand = seeded(2520); // Dubai, 25.20 N

  const y0 = geo.c0 * h;
  const y1 = geo.c1 * h;
  const coastY = (x: number) => y0 + ((y1 - y0) * x) / w;
  const angle = Math.atan2(y1 - y0, w);
  const ux = Math.cos(angle); // along the coast
  const uy = Math.sin(angle);
  const nx = -uy; // inland normal (pointing down-right, away from the water)
  const ny = ux;

  // Water and land
  ctx.fillStyle = "rgba(3, 6, 14, 0.9)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, y1);
  ctx.lineTo(0, y0);
  ctx.closePath();
  ctx.fill();

  const dot = (x: number, y: number, r: number, c: number[], a: number) => {
    if (x < -4 || y < -4 || x > w + 4 || y > h + 4) return;
    ctx.fillStyle = rgba(c, a);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const diag = Math.hypot(w, h);
  const step = Math.max(22, Math.min(34, w / 48));

  // How built-up a point is: strongest along the coast and around the hubs, thinning into the desert.
  const density = (x: number, y: number) => {
    const inland = (x - 0) * nx + (y - y0) * ny; // distance from the coast line
    if (inland < 2) return 0;
    let d = Math.exp(-inland / (diag * 0.12)) * 0.75;
    for (const hub of geo.hubs) {
      const r2 = ((x - hub.x) ** 2 + (y - hub.y) ** 2) / (hub.r * hub.r);
      d += hub.k * Math.exp(-r2);
    }
    return Math.min(1, d);
  };

  // Street grid in blocks: avenues along the coast, streets across it. Each block edge is
  // lit or dark by the density, so the city reads as neighbourhoods rather than stripes.
  const across = step * 1.25;
  const rows = Math.ceil((diag * 0.9) / step);
  const cols = Math.ceil((diag * 1.4) / across);
  const at = (i: number, j: number) => ({
    x: nx * i * step + ux * (j * across - diag * 0.2),
    y: y0 + ny * i * step + uy * (j * across - diag * 0.2),
  });
  for (let i = 1; i < rows; i += 1) {
    for (let j = 0; j < cols; j += 1) {
      const p = at(i, j);
      if (p.x < -step * 2 || p.x > w + step * 2 || p.y < -step * 2 || p.y > h + step * 2) continue;
      const d = density(p.x, p.y);
      if (d < 0.04) continue;
      const edges = [at(i, j + 1), at(i + 1, j)];
      for (const q of edges) {
        if (rand() > d * 1.15) continue;
        const len = Math.hypot(q.x - p.x, q.y - p.y);
        const gap = 3.4 + (1 - d) * 3;
        for (let s = 0; s < len; s += gap) {
          const t = s / len;
          const x = p.x + (q.x - p.x) * t;
          const y = p.y + (q.y - p.y) * t;
          const tone = rand();
          dot(x, y, 0.55 + rand() * 0.5 + d * 0.3, tone < 0.8 ? CLOUD : tone < 0.95 ? TAXI_NIGHT : SKY, 0.15 + d * 0.6 * (0.5 + rand() * 0.5));
        }
      }
      // Buildings inside the block
      const inner = Math.round(d * 5 * rand());
      for (let k = 0; k < inner; k += 1) {
        const x = p.x + ux * across * rand() + nx * step * rand();
        const y = p.y + uy * across * rand() + ny * step * rand();
        dot(x, y, 0.6 + rand() * 0.8, CLOUD, 0.25 + d * 0.55);
      }
    }
  }

  // The coast, lit end to end
  for (let x = 0; x < w; x += 2.2) {
    const y = coastY(x) + rand() * 3;
    dot(x, y, 0.8 + rand() * 0.6, CLOUD, 0.5 + rand() * 0.45);
  }

  // One bright arterial road a little inland, parallel to the coast
  const artery = step * 3.2;
  for (let t = -diag * 0.1; t < diag * 1.2; t += 3) {
    const x = ux * t + nx * artery;
    const y = y0 + uy * t + ny * artery;
    dot(x, y, 1 + rand() * 0.5, rand() < 0.6 ? CLOUD : TAXI_NIGHT, 0.7 + rand() * 0.3);
  }

  // The Palm: trunk out into the water, sixteen fronds, a crescent around them
  const px = w * 0.16;
  const py = coastY(px);
  const out = -1; // into the water is against the inland normal
  const trunk = Math.min(w, h) * 0.2;
  const tip = { x: px + nx * trunk * out, y: py + ny * trunk * out };
  for (let s = 0; s <= trunk; s += 3) dot(px + nx * s * out, py + ny * s * out, 1, CLOUD, 0.8);
  const fronds = 16;
  for (let f = 0; f < fronds; f += 1) {
    const at = trunk * (0.3 + (0.62 * Math.floor(f / 2)) / (fronds / 2));
    const side = f % 2 === 0 ? 1 : -1;
    const bx = px + nx * at * out;
    const by = py + ny * at * out;
    const len = trunk * 0.32 * (1 - Math.abs(at / trunk - 0.6) * 0.6);
    for (let s = 4; s <= len; s += 3.2) {
      dot(bx + ux * s * side, by + uy * s * side, 0.8, rand() < 0.85 ? CLOUD : SKY, 0.6);
    }
  }
  const crescentR = trunk * 0.62;
  const cc = { x: px + nx * trunk * 0.55 * out, y: py + ny * trunk * 0.55 * out };
  const base = Math.atan2(tip.y - cc.y, tip.x - cc.x);
  for (let a = -1.7; a <= 1.7; a += 0.03) {
    const ang = base + a;
    dot(cc.x + Math.cos(ang) * crescentR, cc.y + Math.sin(ang) * crescentR, 0.9, CLOUD, 0.65);
  }

  // The creek: a dark winding cut through the lights, north east of the center
  ctx.strokeStyle = "rgba(4, 8, 18, 0.95)";
  ctx.lineWidth = Math.max(5, step * 0.35);
  ctx.lineCap = "round";
  ctx.beginPath();
  const cx0 = w * 0.6;
  const cy0 = coastY(cx0);
  ctx.moveTo(cx0, cy0);
  ctx.bezierCurveTo(
    cx0 + nx * step * 2 + ux * step,
    cy0 + ny * step * 2 + uy * step,
    cx0 + nx * step * 3 - ux * step,
    cy0 + ny * step * 3 - uy * step,
    cx0 + nx * step * 5.5,
    cy0 + ny * step * 5.5,
  );
  ctx.stroke();
}
