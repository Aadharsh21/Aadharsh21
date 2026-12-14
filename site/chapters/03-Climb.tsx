/*
 * Chapter 3: the climb over Dubai (midnight).
 *
 * Scroll timeline (pinned for four screens, scrubbed, rewinds on the way back):
 *   0.4  the contrail draws the route from Madurai to Dubai, the jet riding its tip
 *   3.5  at Dubai, "Grew up in Dubai" unfolds from the pin
 *   4.6  the map falls away and Dubai at night comes up: the lit grid, the Palm, the Gulf
 *   6.0  the line runs to Manipal University Dubai; its card unfolds from that point
 *   8.0  then on to Sharjah and the Bank of Sharjah card, with the live rates phone
 *   9.7  top of climb: the seatbelt sign in the status pill switches off
 * Without scenes it is a still of Dubai at night with the three stops listed below it.
 */

import { chapterAttrs, dubai } from "@/content/profile";
import { BankPhone } from "@/components/BankPhone";
import { ClimbScene } from "./ClimbScene";

const ROUTE_KM = "2,950 KM"; // great circle, Madurai (IXM) to Dubai (DXB)

export function Climb() {

  const [biotech, bank] = dubai.waypoints;

  return (
    <section {...chapterAttrs("climb", true)} aria-labelledby="climb-h" className="climb">
      <ClimbScene />
      <div className="cl-stage">
        <div className="cl-map" aria-hidden="true">
          <svg className="cl-svg cl-graticule" preserveAspectRatio="none">
            <defs>
              <pattern id="cl-grid" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M80 0H0V80" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cl-grid)" />
          </svg>
          <svg className="cl-svg">
            <path id="cl-arc" className="cl-route" d="M0,0" />
            <g id="cl-plane">
              <path
                transform="translate(-12 -12)"
                fill="currentColor"
                className="cl-plane-icon"
                d="M12 1.8c.86 0 1.5 1.05 1.5 2.3v4.75l7.9 4.55v2.05l-7.9-2.3v4.6l2.3 1.7v1.75L12 20.15 8.2 21.2v-1.75l2.3-1.7v-4.6l-7.9 2.3v-2.05l7.9-4.55V4.1c0-1.25.64-2.3 1.5-2.3Z"
              />
            </g>
          </svg>
          <span className="cl-pin" data-pin="madurai">
            <i />
            <span className="cl-pin-label">
              MADURAI <em>IXM</em>
            </span>
          </span>
          <span className="cl-pin" data-pin="dubai">
            <i />
            <span className="cl-pin-label">
              DUBAI <em>DXB</em>
            </span>
          </span>
          <span className="cl-distance">{ROUTE_KM}</span>
        </div>

        <div className="cl-city" aria-hidden="true">
          <canvas className="cl-city-canvas" />
          <svg className="cl-svg">
            <path id="cl-leg1" className="cl-route" d="M0,0" />
            <path id="cl-leg2" className="cl-route" d="M0,0" />
            <circle id="cl-tip" r="4" className="cl-tip" />
          </svg>
          <span className="cl-pin" data-pin="home">
            <i />
            <span className="cl-pin-label">DUBAI</span>
          </span>
          <span className="cl-pin" data-pin="manipal">
            <i />
            <span className="cl-pin-label">ACADEMIC CITY</span>
          </span>
          <span className="cl-pin" data-pin="sharjah">
            <i />
            <span className="cl-pin-label">SHARJAH</span>
          </span>
        </div>

        <div className="cl-cards">
          <article className="cl-card" data-card="home">
            <h2 id="climb-h" className="cl-card-title">
              {dubai.heading}
            </h2>
            <p>{dubai.school}</p>
            <p>{dubai.languages}</p>
          </article>
          <article className="cl-card" data-card="biotech">
            <h3 className="cl-card-title">{biotech.role}</h3>
            <p className="cl-card-org">
              {biotech.org}, {biotech.when}
            </p>
            <p>{biotech.text}</p>
          </article>
          <article className="cl-card cl-card-wide" data-card="bank">
            <div>
              <h3 className="cl-card-title">{bank.role}</h3>
              <p className="cl-card-org">
                {bank.org}, {bank.when}
              </p>
              <p>{bank.text}</p>
            </div>
            <BankPhone />
          </article>
        </div>
      </div>
    </section>
  );
}
