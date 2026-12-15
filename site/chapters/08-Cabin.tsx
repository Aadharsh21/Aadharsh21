/*
 * Chapter 8: in-flight entertainment (cabin night). The daylight dims as the cabin lights go down.
 *
 * A seatback screen fills the view and powers on. Four channels; tapping one changes the
 * channel, so the chapter takes one screen. Channels crossfade in place (the screen keeps the
 * height of its tallest channel, so nothing jumps). Nothing plays sound: the music channel
 * links out to Spotify, and an embedded playlist will only ever play when someone presses play.
 * Without script every channel is shown, one after another.
 */

import { chapterAttrs, offDuty, person } from "@/content/profile";
import { CabinScene } from "./CabinScene";

const CHANNELS = [
  { id: "music", label: "Music" },
  { id: "football", label: "Number 21" },
  { id: "photos", label: "Photography" },
  { id: "food", label: "Food and places" },
] as const;

/** A stand-in print until Aadharsh's own photos arrive. Drawn, labeled, never passed off as a photo. */
function StandIn({ seed, className }: { seed: number; className?: string }) {
  const hill = (k: number) => 70 + ((seed * 37 + k * 23) % 30);
  return (
    <figure className={`cb-print ${className ?? ""}`}>
      <svg viewBox="0 0 160 120" aria-hidden="true">
        <defs>
          <linearGradient id={`cb-g${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="cb-print-sky1" />
            <stop offset="1" className="cb-print-sky2" />
          </linearGradient>
        </defs>
        <rect width="160" height="120" fill={`url(#cb-g${seed})`} />
        <circle cx={40 + ((seed * 29) % 80)} cy={38 + ((seed * 13) % 18)} r="11" className="cb-print-sun" />
        <path d={`M0 ${hill(1)} Q40 ${hill(2) - 14} 80 ${hill(3)} T160 ${hill(4)} V120 H0 Z`} className="cb-print-far" />
        <path d={`M0 ${hill(5) + 18} Q60 ${hill(6) + 2} 110 ${hill(7) + 16} T160 ${hill(8) + 12} V120 H0 Z`} className="cb-print-near" />
      </svg>
      <figcaption>Stand-in photo</figcaption>
    </figure>
  );
}

function Pitch() {
  // A pitch seen from above, attacking right. Left wing is the top flank when facing right.
  return (
    <svg viewBox="0 0 210 136" className="cb-pitch" role="img" aria-label="Pitch with attacking midfield and left wing marked">
      <rect x="1" y="1" width="208" height="134" rx="3" className="cb-pitch-turf" />
      <g className="cb-pitch-lines">
        <rect x="1" y="1" width="208" height="134" rx="3" />
        <line x1="105" y1="1" x2="105" y2="135" />
        <circle cx="105" cy="68" r="18" />
        <rect x="1" y="34" width="33" height="68" />
        <rect x="176" y="34" width="33" height="68" />
        <rect x="1" y="52" width="11" height="32" />
        <rect x="198" y="52" width="11" height="32" />
      </g>
      <g className="cb-pos">
        <circle cx="150" cy="68" r="9" />
        <text x="150" y="88" textAnchor="middle">
          AM
        </text>
      </g>
      <g className="cb-pos">
        <circle cx="168" cy="22" r="9" />
        <text x="168" y="42" textAnchor="middle">
          LW
        </text>
      </g>
      <path d="M126 112 h26 m-6 -5 l6 5 l-6 5" className="cb-pitch-arrow" />
    </svg>
  );
}

export function Cabin() {
  const { music, football, photography, food } = offDuty;
  return (
    <section {...chapterAttrs("cabin")} aria-labelledby="cabin-h" className="cabin">
      <CabinScene />
      <div className="cb-inner">
        <header className="cb-head">
          <h2 id="cabin-h" className="cb-title font-display">
            Off duty
          </h2>
          <p className="cb-lede">In-flight entertainment. Pick a channel.</p>
        </header>

        <div className="cb-seat">
          <div className="cb-screen" data-screen>
            <div className="cb-bar" aria-hidden="true">
              <span>In-flight entertainment</span>
              <span className="cb-bar-data">CRUISE, 36,000 FT</span>
            </div>
            <div className="cb-body">
              <div className="cb-tabs" role="tablist" aria-label="Channels">
                {CHANNELS.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    id={`cb-tab-${c.id}`}
                    aria-controls={`cb-ch-${c.id}`}
                    aria-selected={i === 0 ? "true" : "false"}
                    tabIndex={i === 0 ? 0 : -1}
                    className="cb-tab"
                  >
                    <span className="cb-tab-n">{String(i + 1).padStart(2, "0")}</span>
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="cb-channels">
                <div role="tabpanel" id="cb-ch-music" aria-labelledby="cb-tab-music" className="cb-ch" data-active>
                  <p className="cb-ch-label">{music.heading}</p>
                  <ul className="cb-artists">
                    {music.artists.map((a) => (
                      <li key={a} className="font-display">
                        {a}
                      </li>
                    ))}
                  </ul>
                  <p className="cb-ch-text">{music.played}</p>
                  <p>
                    <a className="btn btn-go" href={person.links.spotify} target="_blank" rel="noreferrer">
                      Open my Spotify
                    </a>
                  </p>
                </div>

                <div role="tabpanel" id="cb-ch-football" aria-labelledby="cb-tab-football" className="cb-ch cb-ch-football">
                  <div className="cb-jersey" aria-hidden="true">
                    <span className="font-display">21</span>
                  </div>
                  <div className="cb-football-text">
                    <p className="cb-ch-label">{football.heading}</p>
                    <p className="cb-ch-text">{football.text}</p>
                    <Pitch />
                  </div>
                </div>

                <div role="tabpanel" id="cb-ch-photos" aria-labelledby="cb-tab-photos" className="cb-ch">
                  <div className="cb-table" aria-hidden="true">
                    <StandIn seed={1} />
                    <StandIn seed={2} />
                    <StandIn seed={3} />
                    <StandIn seed={4} />
                  </div>
                  <p className="cb-ch-label">{photography.heading}</p>
                  <p className="cb-ch-text">
                    {photography.text}{" "}
                    <a className="link" href="#p-keepers">
                      See Keepers, the photo culling app I built
                    </a>
                  </p>
                </div>

                <div role="tabpanel" id="cb-ch-food" aria-labelledby="cb-tab-food" className="cb-ch">
                  <div className="cb-row" aria-hidden="true">
                    <StandIn seed={5} />
                    <StandIn seed={6} />
                    <StandIn seed={7} />
                  </div>
                  <p className="cb-ch-label">{food.heading}</p>
                  <p className="cb-ch-text">{food.text}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
