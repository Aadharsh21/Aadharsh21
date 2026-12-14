"use client";

/*
 * Behaviour for chapter 8 (markup in 08-Cabin.tsx): the screen powers on once when it comes
 * into view, and the channel tabs (click, or arrow keys, Home and End, per the tabs pattern).
 * Channels switch with CSS transitions, so a fast second tap retargets instead of queuing.
 */

import { useEffect } from "react";
import { motionAllowed } from "@/motion/scenes";

export function CabinScene() {
  useEffect(() => {
    const el = document.getElementById("cabin");
    const screen = el?.querySelector<HTMLElement>("[data-screen]");
    if (!el || !screen) return;
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls") ?? "")!);

    const select = (i: number, focus: boolean) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on) panels[k]!.setAttribute("data-active", "");
        else panels[k]!.removeAttribute("data-active");
      });
      if (focus) tabs[i]!.focus();
    };
    const onClick = (e: Event) => select(tabs.indexOf(e.currentTarget as HTMLButtonElement), false);
    const onKey = (e: KeyboardEvent) => {
      const i = tabs.indexOf(e.currentTarget as HTMLButtonElement);
      const n = tabs.length;
      const next =
        e.key === "ArrowRight" || e.key === "ArrowDown"
          ? (i + 1) % n
          : e.key === "ArrowLeft" || e.key === "ArrowUp"
            ? (i - 1 + n) % n
            : e.key === "Home"
              ? 0
              : e.key === "End"
                ? n - 1
                : -1;
      if (next < 0) return;
      e.preventDefault();
      select(next, true);
    };
    tabs.forEach((t) => {
      t.addEventListener("click", onClick);
      t.addEventListener("keydown", onKey);
    });

    // Power on, once
    let io: IntersectionObserver | undefined;
    if (motionAllowed()) {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          screen.classList.add("cb-booting");
          window.setTimeout(() => screen.classList.remove("cb-booting"), 900);
        },
        { threshold: 0 },
      );
      io.observe(screen);
    }

    return () => {
      io?.disconnect();
      tabs.forEach((t) => {
        t.removeEventListener("click", onClick);
        t.removeEventListener("keydown", onKey);
      });
    };
  }, []);
  return null;
}
