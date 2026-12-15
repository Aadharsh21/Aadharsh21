"use client";

/*
 * A phone showing rates updating live, the way the Bank of Sharjah feature does.
 * The app is the bank's, so this is an illustration with sample numbers, and it says so.
 * Rates tick only while the phone is on screen and visible, and never with reduced motion.
 */

import { useEffect, useRef, useState } from "react";

type Rate = { label: string; value: number; digits: number; suffix?: string; fx: boolean; pegged?: boolean };

const START: Rate[] = [
  { label: "FD 6 months", value: 4.25, digits: 2, suffix: "%", fx: false },
  { label: "FD 1 year", value: 4.5, digits: 2, suffix: "%", fx: false },
  // the dirham is pegged to the dollar, so this one never moves
  { label: "USD / AED", value: 3.6725, digits: 4, fx: true, pegged: true },
  { label: "EUR / AED", value: 3.981, digits: 4, fx: true },
  { label: "INR / AED", value: 0.0432, digits: 4, fx: true },
];

export function BankPhone() {
  const root = useRef<HTMLDivElement>(null);
  const [rates, setRates] = useState(START);
  const [tick, setTick] = useState<number[]>(START.map(() => 0));

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = false;
    const io = new IntersectionObserver(([e]) => (inView = !!e?.isIntersecting));
    io.observe(el);
    let n = 0;
    const id = window.setInterval(() => {
      if (!inView || document.hidden) return;
      const card = el.closest<HTMLElement>(".cl-card");
      if (card && Number(getComputedStyle(card).opacity) < 0.6) return;
      n += 1;
      setRates((prev) =>
        prev.map((r) => {
          if (r.pegged) return r;
          if (r.fx) {
            const drift = (Math.random() - 0.5) * (r.value * 0.0012);
            return { ...r, value: r.value + drift };
          }
          // Deposit rates move rarely, in small steps
          if (n % 6 === 0 && Math.random() < 0.5) return { ...r, value: r.value + (Math.random() < 0.5 ? -0.05 : 0.05) };
          return r;
        }),
      );
      setTick((t) => t.map((x, i) => (START[i]!.pegged ? x : START[i]!.fx || n % 6 === 0 ? x + 1 : x)));
    }, 1600);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, []);

  return (
    <div ref={root} className="bank-phone" role="img" aria-label="Illustration of the rates screen, with sample numbers">
      <div className="bank-screen">
        <p className="bank-head">
          <span>Rates</span>
          <span className="bank-live">Live</span>
        </p>
        <ul aria-hidden="true">
          {rates.map((r, i) => (
            <li key={r.label}>
              <span>{r.label}</span>
              <span className="bank-value tabular" key={tick[i]}>
                {r.value.toFixed(r.digits)}
                {r.suffix ?? ""}
              </span>
            </li>
          ))}
        </ul>
        <p className="bank-note">Illustration, sample numbers</p>
      </div>
    </div>
  );
}
