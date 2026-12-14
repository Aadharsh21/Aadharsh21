/*
 * Chapter 6: stopovers (midnight). The daylight of the manifest sets into night on the way in.
 *
 * A passport page. One stamp per hackathon, in date order, slams down when the page comes into
 * view: a squash on impact and a little ink spread. VillageHacks lands last, biggest, in taxiway
 * blue, because it placed, and only it carries a result. Tap a stamp to open its story; it grows out of the stamp and closes
 * faster than it opens. Without script the stories sit under the page as plain text.
 */

import { chapterAttrs, hackathons } from "@/content/profile";
import { StopoversScene } from "./StopoversScene";

type H = (typeof hackathons)[number];

const STAMP: Record<string, { shape: "rect" | "circle" | "hex" | "seal"; line: string; tilt: number }> = {
  devhacks: { shape: "rect", line: "OCT 2026", tilt: -6 },
  solana: { shape: "circle", line: "NOV 2026", tilt: 5 },
  sunhacks: { shape: "hex", line: "NOV 14 2026", tilt: -3 },
  villagehacks: { shape: "seal", line: "NOV 21 TO 22 2026", tilt: 4 },
};

function Border({ shape }: { shape: string }) {
  if (shape === "circle" || shape === "seal")
    return (
      <svg viewBox="0 0 200 200" className="st-border" aria-hidden="true">
        <circle cx="100" cy="100" r="94" />
        <circle cx="100" cy="100" r={shape === "seal" ? 84 : 86} className="st-thin" />
        {shape === "seal" ? <circle cx="100" cy="100" r="70" className="st-dash" /> : null}
      </svg>
    );
  if (shape === "hex")
    return (
      <svg viewBox="0 0 240 160" className="st-border" aria-hidden="true">
        <path d="M40 6 H200 L234 80 L200 154 H40 L6 80 Z" />
        <path d="M46 16 H194 L224 80 L194 144 H46 L16 80 Z" className="st-thin" />
      </svg>
    );
  return (
    <svg viewBox="0 0 240 160" className="st-border" aria-hidden="true">
      <path d="M18 6 H222 L234 18 V142 L222 154 H18 L6 142 V18 Z" />
      <rect x="16" y="16" width="208" height="128" rx="4" className="st-thin" />
    </svg>
  );
}

function projectsOf(h: H) {
  return h.entries.map((e) => e.project).join(" and ");
}

export function Stopovers() {
  return (
    <section {...chapterAttrs("stopovers")} aria-labelledby="stopovers-h" className="stopovers">
      <StopoversScene />
      <div className="st-inner">
        <header className="st-head">
          <h2 id="stopovers-h" className="st-title font-display">
            Stopovers
          </h2>
          <p className="st-lede">Four hackathons this fall, one podium. Tap a stamp for the story.</p>
        </header>

        <div className="st-page" data-page>
          <div className="st-page-top" aria-hidden="true">
            <span>Entries</span>
            <span>Fall 2026</span>
          </div>
          <ul className="st-stamps">
            {hackathons.map((h, i) => {
              const s = STAMP[h.id]!;
              return (
                <li key={h.id} className={`st-slot st-slot-${h.id}`}>
                  <button
                    type="button"
                    className="st-stamp"
                    data-shape={s.shape}
                    data-placed={h.result ? "true" : undefined}
                    data-stamp={i}
                    style={{ "--tilt": `${s.tilt}deg` } as React.CSSProperties}
                    aria-expanded="false"
                    aria-controls={`story-${h.id}`}
                  >
                    <span className="st-bleed" aria-hidden="true">
                      <Border shape={s.shape} />
                    </span>
                    <Border shape={s.shape} />
                    <span className="st-text">
                      <span className="st-event">{h.event.replace(/ \(.*\)$/, "").replace(/, ASU$/, "")}</span>
                      <span className="st-date">{s.line}</span>
                      <span className="st-project">{projectsOf(h)}</span>
                      {h.result ? <span className="st-result">{h.result}</span> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {hackathons.map((h) => (
            <div key={h.id} id={`story-${h.id}`} className="st-story" role="region" aria-label={`${h.event} story`}>
              <div className="st-story-head">
                <p className="st-story-event font-display">{h.event}</p>
                <p className="st-story-meta">
                  {h.when}
                  {h.result ? `, ${h.result}` : ""}
                </p>
              </div>
              {h.entries.map((e) => (
                <div key={e.project} className="st-entry">
                  <p className="st-entry-name">{e.project}</p>
                  <p>{e.text}</p>
                  <p className="st-entry-part">{e.part}</p>
                  {e.href ? (
                    <a className="link st-entry-link" href={e.href}>
                      View the repo
                    </a>
                  ) : null}
                </div>
              ))}
              <button type="button" className="st-close" data-close>
                Close
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
