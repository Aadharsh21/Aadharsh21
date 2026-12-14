/*
 * Chapter 9: landing (night). The flight comes home.
 *
 * The touchdown (pinned, scrubbed): the jet comes down the glide path onto a lit runway,
 * flares, touches down with a puff at the wheels, and rolls out. The arrivals board above
 * flips from LANDING to ARRIVED at touchdown. On capable devices the jet is the 3D one
 * (jet/jet3d.ts, loaded only when this chapter is near); everywhere else, including reduced
 * motion and no script, the drawn scene below is the finished frame: the jet on the runway.
 *
 * Then contact: the approach lights run toward the email button, LinkedIn and GitHub, and a
 * boarding pass whose stub tears off to download the resume, with a plain button beside it.
 */

import { chapterAttrs, landing, person } from "@/content/profile";
import { DrawnJet } from "@/jet/DrawnJet";
import { SplitFlap } from "@/components/SplitFlap";
import { DownloadIcon, MailIcon, PlaneIcon } from "@/components/icons";
import { LandingScene } from "./LandingScene";

const COLS = [
  { key: "time", label: "ARR", width: 8, text: "NOW" },
  { key: "flight", label: "FLIGHT", width: 8, text: "AADHARSH" },
  { key: "destination", label: "FROM", width: 12, text: "MADURAI" },
  { key: "status", label: "STATUS", width: 9, text: "ARRIVED" },
] as const;

export function Landing() {
  return (
    <section
      {...chapterAttrs("landing", true)}
      aria-labelledby="landing-h"
      className="landing"
    >
      <LandingScene />

      <div className="ld-stage" data-stage>
        <div className="ld-sky" aria-hidden="true" />
        <div className="ld-drawn" aria-hidden="true">
          <svg
            viewBox="0 0 400 200"
            preserveAspectRatio="xMidYMax slice"
            className="ld-runway"
          >
            <path d="M176 60 L224 60 L400 200 L0 200 Z" className="ld-rw" />
            <path d="M200 64 V200" className="ld-rw-center" />
            {Array.from({ length: 9 }, (_, i) => {
              const t = i / 8;
              const y = 60 + 140 * t * t;
              const half = 24 + 176 * t * t;
              return (
                <g key={i}>
                  <circle
                    cx={200 - half - 3}
                    cy={y}
                    r={1 + t * 1.6}
                    className="ld-rw-light"
                  />
                  <circle
                    cx={200 + half + 3}
                    cy={y}
                    r={1 + t * 1.6}
                    className="ld-rw-light"
                  />
                </g>
              );
            })}
          </svg>
          <DrawnJet className="ld-drawn-jet" />
        </div>
        <canvas className="ld-canvas" aria-hidden="true" />

        <div
          className="ld-board board rounded-[0.875rem] border border-hairline bg-panel"
          data-arrivals
        >
          <div className="ld-board-head">
            <p className="ld-board-title font-display">
              <PlaneIcon className="ld-board-icon" />
              Arrivals
            </p>
          </div>
          <div className="board-grid ld-board-grid">
            <div className="board-cols board-row" aria-hidden="true">
              {COLS.map((c) => (
                <span key={c.key} className={`cell cell-${c.key} ld-board-col`}>
                  {c.label}
                </span>
              ))}
            </div>
            <ol className="board-rows" aria-label="Arrivals">
              <li
                className="board-row tone-boarding is-boarding"
                data-arrived-row
              >
                <span className="sr-only">
                  Aadharsh, from Madurai, arrived.
                </span>
                {COLS.map((c) => (
                  <span key={c.key} className={`cell cell-${c.key}`}>
                    <SplitFlap
                      text={c.text}
                      width={c.width}
                      startAt={0}
                      flips={4}
                      field={`arr-${c.key}`}
                    />
                  </span>
                ))}
              </li>
            </ol>
          </div>
        </div>
      </div>

      <div className="ld-contact" id="contact">
        <div className="ld-copy">
          <h2 id="landing-h" className="ld-title font-display">
            {landing.heading}
          </h2>
          <p className="ld-text">{landing.text}</p>
          <p className="ld-email-row">
            {/* approach lights, sequenced toward the button (each flashes once every 2 seconds) */}
            <span className="ld-approach" aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <span
                  key={i}
                  className="ld-light"
                  style={{ "--i": i } as React.CSSProperties}
                />
              ))}
            </span>
            <a className="btn btn-go ld-email" href={`mailto:${person.email}`}>
              <MailIcon className="size-5" />
              Email me
            </a>
            <span className="ld-address">{person.email}</span>
          </p>
          <p className="ld-links">
            <a className="link" href={person.links.linkedin}>
              LinkedIn
            </a>
            <a className="link" href={person.links.github}>
              GitHub
            </a>
          </p>
        </div>

        <div className="ld-side">
          <div className="ld-pass" data-pass>
            <div className="ld-pass-main">
              <p className="ld-pass-label">Boarding pass</p>
              <p className="ld-pass-name font-display">{person.name}</p>
              <dl className="ld-pass-grid">
                <div>
                  <dt>From</dt>
                  <dd>Madurai</dd>
                </div>
                <div>
                  <dt>To</dt>
                  <dd>Your team</dd>
                </div>
                <div>
                  <dt>Boards</dt>
                  <dd>Summer 2027</dd>
                </div>
                <div>
                  <dt>Seat</dt>
                  <dd>21</dd>
                </div>
              </dl>
            </div>
            <a
              className="ld-stub"
              href={person.resume.href}
              download={person.resume.fileName}
              data-stub
            >
              <span className="ld-stub-perf" aria-hidden="true" />
              <DownloadIcon className="size-6" />
              <span className="ld-stub-text">Tear off for my resume</span>
              <span className="ld-stub-sub">PDF</span>
            </a>
          </div>
          <p className="ld-plain">
            <a
              className="btn btn-quiet"
              href={person.resume.href}
              download={person.resume.fileName}
            >
              <DownloadIcon className="size-5" />
              Download resume
            </a>
          </p>
        </div>
      </div>

      <footer className="ld-footer">
        <p>
          {landing.footer}{" "}
          <a className="link" href={person.links.source}>
            View the source
          </a>
        </p>
      </footer>
    </section>
  );
}
