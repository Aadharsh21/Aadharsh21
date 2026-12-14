"use client";

/*
 * The flight status pill: phase, place and altitude, read live from the scroll.
 * Tapping it opens the route menu, which grows out of the pill (origin: top center)
 * and closes at about half its opening time.
 */

import { useEffect, useId, useRef, useState } from "react";
import { chapters, person } from "@/content/profile";
import { flyTo, formatAltitude, subscribe } from "./flightState";

function SeatbeltIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <path d="M3 7.5h4.5M12.5 7.5H17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="7.25" y="5" width="5.5" height="5" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 10v5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function StatusPill() {
  const phase = useRef<HTMLSpanElement>(null);
  const place = useRef<HTMLSpanElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const belt = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("departures");
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Write straight to the text nodes: the altitude changes every frame during the climb.
  useEffect(
    () =>
      subscribe((s) => {
        if (phase.current && phase.current.textContent !== s.phase) phase.current.textContent = s.phase;
        if (place.current && place.current.textContent !== s.place) place.current.textContent = s.place;
        const a = formatAltitude(s.altitude);
        if (alt.current && alt.current.textContent !== a) alt.current.textContent = a;
        if (belt.current) belt.current.dataset.on = s.seatbelt ? "true" : "false";
        setCurrent((c) => (c === s.chapter ? c : s.chapter));
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const first = menu.current?.querySelector<HTMLElement>("[aria-current='true'], button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="pill-wrap absolute left-1/2 -translate-x-1/2">
      <button
        ref={button}
        type="button"
        className="pill"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Flight status. Open the route"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="pill-flight hidden text-cloud sm:inline">{person.flight}</span>
        <span aria-hidden className="pill-dot hidden sm:block" />
        <span ref={phase}>AT GATE</span>
        <span aria-hidden className="pill-dot hidden md:block" />
        <span ref={place} className="hidden md:inline">
          MADURAI
        </span>
        <span aria-hidden className="pill-dot" />
        <span ref={alt} className="tabular">
          0 FT
        </span>
        <span ref={belt} className="pill-belt hidden sm:flex" data-on="true" title="Seatbelt sign">
          <SeatbeltIcon className="size-[1.05rem]" />
        </span>
      </button>

      <div id={menuId} ref={menu} className="route-menu" data-open={open} role="dialog" aria-label="Route" inert={!open}>
        <p className="route-title">Route</p>
        <ol>
          {chapters.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-current={c.id === current ? "true" : undefined}
                onClick={() => {
                  setOpen(false);
                  flyTo(c.id);
                }}
              >
                <span className="route-label">{c.label}</span>
                <span className="route-place">{c.place}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
