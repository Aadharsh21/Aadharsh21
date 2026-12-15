/*
 * The checks that run on every push (and locally with `npm run check` against a served build):
 * scroll the whole flight at a laptop and a phone width, fail on horizontal overflow, page
 * errors or any axe violation (WCAG 2.2 AA plus best practice), and save a screenshot of every
 * chapter to check-output/ for review.
 */

import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const BASE = process.env.SITE_URL ?? "http://localhost:4322/";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const CHAPTERS = ["departures", "takeoff", "climb", "cruise", "manifest", "stopovers", "skills", "cabin", "landing"];
const RUNS = [
  { name: "laptop", width: 1440, height: 900, reducedMotion: "no-preference" },
  { name: "phone", width: 390, height: 844, reducedMotion: "reduce" },
  { name: "small-phone", width: 320, height: 640, reducedMotion: "no-preference" },
];

const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
await mkdir("check-output", { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME });
const failures = [];

for (const run of RUNS) {
  const page = await browser.newPage({ viewport: { width: run.width, height: run.height }, reducedMotion: run.reducedMotion });
  page.on("pageerror", (e) => failures.push(`${run.name}: page error: ${e.message}`));
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(1500);

  // Scroll the whole flight so every scene builds, watching for anything wider than the screen
  let y = 0;
  for (;;) {
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    if (y > total) break;
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(50);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (wide > 0) failures.push(`${run.name}: page is ${wide}px wider than the screen near y=${y}`);
    y += run.height * 0.6;
  }
  await page.waitForTimeout(1000);

  for (const id of CHAPTERS) {
    await page.evaluate((c) => document.getElementById(c)?.scrollIntoView(), id);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `check-output/${run.name}-${id}.png` });
  }

  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(() =>
    window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } }),
  );
  for (const v of result.violations)
    failures.push(`${run.name}: axe ${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
  console.log(`${run.name}: ${result.passes.length} axe rules passed, ${result.violations.length} violations`);
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("All checks passed.");
