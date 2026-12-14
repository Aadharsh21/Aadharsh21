/*
 * Clouds, drawn once into canvases for the punch-through:
 *   under: the cloud deck seen from below at night, hanging from the top of the screen
 *   wisps: streaks of cloud rushing past inside the deck
 *   tops:  a sea of sunlit cloud tops seen from above in daylight
 * Built from overlapping puffs with a light top and a shaded base. Palette colors only.
 */

import { seeded } from "@/motion/scenes";

type Mode = "under" | "wisps" | "tops";

function setup(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return null;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function puff(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, top: string, base: string) {
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, top);
  g.addColorStop(1, base);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawClouds(canvas: HTMLCanvasElement, mode: Mode, seed = 36000) {
  const s = setup(canvas);
  if (!s) return;
  const { ctx, w, h } = s;
  const rand = seeded(seed);
  const unit = Math.max(w, 700);

  if (mode === "tops") {
    // Back rows are smaller and hazier; front rows are bigger and brighter.
    const rows = 4;
    for (let row = 0; row < rows; row += 1) {
      const f = row / (rows - 1); // 0 back, 1 front
      const baseY = h * (0.3 + f * 0.55);
      const rMin = unit * (0.025 + f * 0.04);
      const rMax = unit * (0.05 + f * 0.08);
      const haze = 1 - f;
      const top = `rgba(${Math.round(244 - haze * 30)}, ${Math.round(247 - haze * 18)}, 251, ${0.85 + f * 0.15})`;
      const base = `rgba(${Math.round(196 + f * 20)}, ${Math.round(214 + f * 14)}, ${Math.round(236 + f * 6)}, ${0.9 + f * 0.1})`;
      for (let x = -rMax; x < w + rMax; x += rMin * (0.9 + rand() * 0.8)) {
        const r = rMin + rand() * (rMax - rMin);
        puff(ctx, x, baseY - r * 0.35 + rand() * r * 0.3, r, top, base);
      }
      // Fill everything under the row so the sea is solid
      ctx.fillStyle = base;
      ctx.fillRect(0, baseY + rMin * 0.2, w, h);
    }
    return;
  }

  if (mode === "under") {
    // The deck's underside: dark, lit faintly from the city below.
    const baseY = h * 0.55;
    ctx.fillStyle = "rgb(22, 36, 70)";
    ctx.fillRect(0, 0, w, baseY);
    for (let x = -60; x < w + 60; x += unit * (0.03 + rand() * 0.04)) {
      const r = unit * (0.04 + rand() * 0.07);
      puff(ctx, x, baseY + r * (0.1 + rand() * 0.3), r, "rgb(22, 36, 70)", "rgb(38, 58, 104)");
    }
    return;
  }

  // wisps: soft horizontal streaks
  for (let i = 0; i < 46; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const rx = unit * (0.12 + rand() * 0.3);
    const ry = rx * (0.08 + rand() * 0.1);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    const a = 0.25 + rand() * 0.45;
    g.addColorStop(0, `rgba(176, 194, 222, ${a})`);
    g.addColorStop(1, "rgba(176, 194, 222, 0)");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
