/** One set of timing tokens for the whole site (plan: The motion system). */

export const ease = {
  /** Anything arriving */
  enter: "cubic-bezier(0.16, 1, 0.3, 1)",
  /** Anything leaving, at half to a third of its entry time */
  exit: "cubic-bezier(0.7, 0, 0.84, 0)",
  /** Things traveling across the screen */
  move: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

/** Same curves as GSAP CustomEase-free strings (GSAP accepts these names after registration). */
export const gsapEase = {
  enter: "aa21.enter",
  exit: "aa21.exit",
  move: "aa21.move",
} as const;

export const duration = {
  press: 0.12,
  interface: 0.2,
  reveal: 0.7,
  scrubSmoothing: 0.6,
} as const;

/** Uneven stagger: shrinking gaps read as a wave, equal gaps read as a queue. */
export function unevenStagger(index: number, base = 0.06, decay = 0.82): number {
  let total = 0;
  let step = base;
  for (let i = 0; i < index; i += 1) {
    total += step;
    step *= decay;
  }
  return total;
}
