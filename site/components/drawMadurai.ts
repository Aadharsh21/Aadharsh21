/*
 * Madurai on the horizon at night, drawn once into a canvas: a band of city lights and,
 * at the center, the outlines of the Meenakshi temple towers (gopurams) picked out in
 * small lights. Colors come from the site palette only.
 */

import { seeded } from "@/motion/scenes";

const CLOUD = [244, 247, 251];
const TAXI_NIGHT = [143, 176, 255];
const SKY = [90, 169, 255];

function rgba(c: number[], a: number) {
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

export function drawMadurai(canvas: HTMLCanvasElement) {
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
  const rand = seeded(9925); // Madurai, 9.925 N
  const base = h * 0.78; // the horizon line inside the band

  // City lights: denser toward the middle, thinning to the edges, a few rows deep.
  const count = Math.round(w * 1.1);
  for (let i = 0; i < count; i += 1) {
    const x = rand() * w;
    const centrality = 1 - Math.abs(x / w - 0.5) * 2; // 1 center, 0 edges
    if (rand() > 0.25 + centrality * 0.75) continue;
    const depth = rand();
    const y = base - depth * depth * h * 0.32 + rand() * 2;
    const r = 0.5 + rand() * (0.6 + centrality * 0.5);
    const tone = rand();
    const color = tone < 0.72 ? CLOUD : tone < 0.9 ? TAXI_NIGHT : SKY;
    ctx.fillStyle = rgba(color, 0.25 + rand() * 0.6 * (0.5 + centrality * 0.5));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gopurams: tapered towers, tallest at the middle, outlined in small lights.
  const towers = [
    { x: 0.44, hgt: 0.62, wid: 0.028 },
    { x: 0.485, hgt: 0.86, wid: 0.034 },
    { x: 0.52, hgt: 0.74, wid: 0.03 },
    { x: 0.56, hgt: 0.55, wid: 0.026 },
  ];
  const unit = Math.min(w, 1600);
  for (const t of towers) {
    const cx = t.x * w;
    const half = (t.wid * unit) / 2;
    const top = base - t.hgt * h;
    const shoulder = half * 0.42;
    // Silhouette, a shade lighter than the night so it reads against the sky
    ctx.fillStyle = "rgba(14, 22, 44, 0.95)";
    ctx.beginPath();
    ctx.moveTo(cx - half, base);
    ctx.lineTo(cx - shoulder, top + h * 0.04);
    ctx.quadraticCurveTo(cx, top - h * 0.03, cx + shoulder, top + h * 0.04);
    ctx.lineTo(cx + half, base);
    ctx.closePath();
    ctx.fill();
    // Tiers of lights across the tower
    const tiers = Math.round(t.hgt * 9);
    for (let k = 0; k < tiers; k += 1) {
      const f = k / tiers;
      const y = base - f * (base - top - h * 0.04);
      const span = half - (half - shoulder) * f;
      const dots = Math.max(2, Math.round(span / 3.2));
      for (let d = 0; d <= dots; d += 1) {
        const x = cx - span + (2 * span * d) / dots;
        ctx.fillStyle = rgba(CLOUD, 0.35 + 0.4 * (1 - f));
        ctx.beginPath();
        ctx.arc(x, y, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Finial
    ctx.fillStyle = rgba(CLOUD, 0.9);
    ctx.beginPath();
    ctx.arc(cx, top - h * 0.03, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
