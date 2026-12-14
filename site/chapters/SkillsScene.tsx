"use client";

/*
 * Behaviour for chapter 7 (markup in 07-Skills.tsx).
 * Tap a tool: the group's detail line says where it was used (one open per group, tap again
 * to close). Scroll: the contrail runs down the card and each group's check draws as the
 * contrail passes it. With reduced motion the card is served finished, rail and checks drawn.
 */

import { useEffect } from "react";
import { loadGsap, motionAllowed, whenNear } from "@/motion/scenes";

export function SkillsScene() {
  useEffect(() => {
    const el = document.getElementById("skills");
    const card = el?.querySelector<HTMLElement>("[data-card]");
    const tpl = el?.querySelector<HTMLElement>("#sk-uses");
    if (!el || !card || !tpl) return;

    /* ---- Tap a tool ---- */
    const onTool = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement;
      const panel = document.getElementById(btn.getAttribute("aria-controls") ?? "");
      const line = panel?.querySelector<HTMLElement>(".sk-use-line");
      if (!panel || !line) return;
      const group = btn.closest(".sk-group")!;
      const wasOn = btn.getAttribute("aria-pressed") === "true";
      group.querySelectorAll(".sk-tool-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      if (wasOn) {
        panel.removeAttribute("data-open");
        return;
      }
      const src = tpl.querySelector(`[data-for="${CSS.escape(btn.dataset.tool ?? "")}"]`);
      if (!src) return;
      line.replaceChildren(...Array.from(src.cloneNode(true).childNodes));
      btn.setAttribute("aria-pressed", "true");
      panel.setAttribute("data-open", "");
    };
    const buttons = Array.from(card.querySelectorAll<HTMLButtonElement>(".sk-tool-btn"));
    buttons.forEach((b) => b.addEventListener("click", onTool));

    /* ---- The contrail and the checks ---- */
    let dead = false;
    let cleanup: (() => void) | undefined;
    if (motionAllowed()) {
      whenNear(el, "200% 0px")
        .then(() => loadGsap())
        .then(({ gsap, ScrollTrigger }) => {
          if (dead) return;
          const ctx = gsap.context(() => {
            const rail = card.querySelector(".sk-rail")!;
            const groups = Array.from(card.querySelectorAll<HTMLElement>(".sk-group"));
            const tl = gsap.timeline({ defaults: { ease: "none" } });
            tl.fromTo(rail, { scaleY: 0 }, { scaleY: 1, duration: 1, transformOrigin: "50% 0%" }, 0);
            // each check draws when the rail's tip reaches its group
            groups.forEach((g) => {
              const at = () => (g.offsetTop + 14) / card.offsetHeight;
              tl.from(g.querySelector(".sk-check-ring"), { drawSVG: "0% 0%", duration: 0.06, ease: "aa.move" }, at())
                .from(g.querySelector(".sk-check-tick"), { drawSVG: "0% 0%", duration: 0.04, ease: "aa.enter" }, at() + 0.05);
            });
            ScrollTrigger.create({
              trigger: card,
              start: "top 70%",
              end: "bottom 75%",
              scrub: 0.4,
              animation: tl,
              invalidateOnRefresh: true,
              refreshPriority: -1,
            });
          }, el);
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          cleanup = () => ctx.revert();
        });
    }

    return () => {
      dead = true;
      cleanup?.();
      buttons.forEach((b) => b.removeEventListener("click", onTool));
    };
  }, []);
  return null;
}
