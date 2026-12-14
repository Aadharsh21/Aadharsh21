"use client";

/*
 * Behaviour for chapter 6 (markup in 06-Stopovers.tsx). No GSAP here: the stamps are events,
 * not a scrubbed scene, so each plays once with the Web Animations API when the passport page
 * comes into view. Stories open from the stamp that was tapped and close faster than they open.
 */

import { useEffect } from "react";
import { motionAllowed } from "@/motion/scenes";

const ENTER = "cubic-bezier(0.16, 1, 0.3, 1)";
const EXIT = "cubic-bezier(0.7, 0, 0.84, 0)";

export function StopoversScene() {
  useEffect(() => {
    const el = document.getElementById("stopovers");
    const page = el?.querySelector<HTMLElement>("[data-page]");
    if (!el || !page) return;
    const stamps = Array.from(page.querySelectorAll<HTMLButtonElement>(".st-stamp"));
    const stories = Array.from(page.querySelectorAll<HTMLElement>(".st-story"));
    const motion = motionAllowed();

    /* ---- The stamps slam down, in date order ---- */
    let io: IntersectionObserver | undefined;
    if (motion) {
      el.classList.add("st-armed");
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          stamps.forEach((s, i) => {
            const tilt = getComputedStyle(s).getPropertyValue("--tilt").trim() || "0deg";
            const big = s.dataset.placed === "true";
            const delay = 120 + i * 300 + (big ? 140 : 0);
            const r = `rotate(${tilt})`;
            // 220ms down, then a 120ms squash on impact and settle
            s.animate(
              [
                { opacity: 0, transform: `${r} scale(${big ? 1.9 : 1.6})`, easing: "cubic-bezier(0.55, 0, 1, 0.45)" },
                { opacity: 1, transform: `${r} scale(1)`, offset: 0.65 },
                { transform: `${r} scale(1.07, 0.9)`, offset: 0.82 },
                { opacity: 1, transform: `${r} scale(1)` },
              ],
              { duration: 340, delay, fill: "backwards" },
            ).onfinish = () => s.classList.add("st-landed");
            const bleed = s.querySelector<HTMLElement>(".st-bleed");
            bleed?.animate(
              [
                { opacity: 0, transform: "scale(1)" },
                { opacity: 0.4, transform: "scale(1.035)", offset: 0.3 },
                { opacity: 0.16, transform: "scale(1.045)" },
              ],
              { duration: 700, delay: delay + 220, fill: "both", easing: ENTER },
            );
            // the page takes the weight of the last, biggest stamp
            if (big)
              page.animate(
                [{ transform: "translateY(0)" }, { transform: "translateY(3px)" }, { transform: "translateY(0)" }],
                { duration: 180, delay: delay + 220, easing: ENTER },
              );
          });
          window.setTimeout(() => el.classList.remove("st-armed"), 120 + stamps.length * 300 + 600);
        },
        { threshold: 0.35 },
      );
      io.observe(page);
    }

    /* ---- Stories: grow from the stamp, close faster ---- */
    let open: { stamp: HTMLButtonElement; story: HTMLElement } | null = null;
    let closing: Animation | null = null;

    const close = (returnFocus = true) => {
      if (!open) return;
      const { stamp, story } = open;
      open = null;
      stamp.setAttribute("aria-expanded", "false");
      const done = () => {
        story.removeAttribute("data-open");
        closing = null;
      };
      if (motion) {
        closing = story.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.94)" }], {
          duration: 120,
          easing: EXIT,
        });
        closing.onfinish = done;
      } else done();
      if (returnFocus) stamp.focus();
    };

    const show = (stamp: HTMLButtonElement) => {
      const story = document.getElementById(stamp.getAttribute("aria-controls") ?? "");
      if (!story) return;
      if (open?.story === story) return close();
      if (open) close(false);
      closing?.finish();
      story.setAttribute("data-open", "");
      stamp.setAttribute("aria-expanded", "true");
      open = { stamp, story };
      // origin: the stamp's center, in the story's own box
      const s = stamp.getBoundingClientRect();
      const b = story.getBoundingClientRect();
      story.style.transformOrigin = `${s.left + s.width / 2 - b.left}px ${s.top + s.height / 2 - b.top}px`;
      if (motion)
        story.animate([{ opacity: 0, transform: "scale(0.88)" }, { opacity: 1, transform: "scale(1)" }], {
          duration: 260,
          easing: ENTER,
        });
      story.focus({ preventScroll: true });
    };

    const onStamp = (e: Event) => show(e.currentTarget as HTMLButtonElement);
    const onClose = () => close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) close();
    };
    const onDown = (e: PointerEvent) => {
      if (!open) return;
      const t = e.target as Node;
      if (!open.story.contains(t) && !open.stamp.contains(t)) close(false);
    };
    stamps.forEach((s) => s.addEventListener("click", onStamp));
    stories.forEach((st) => {
      st.tabIndex = -1;
      st.querySelector("[data-close]")?.addEventListener("click", onClose);
    });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);

    return () => {
      io?.disconnect();
      el.classList.remove("st-armed");
      stamps.forEach((s) => s.removeEventListener("click", onStamp));
      stories.forEach((st) => st.querySelector("[data-close]")?.removeEventListener("click", onClose));
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);
  return null;
}
