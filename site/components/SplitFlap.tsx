/*
 * Split-flap tiles for the departures boards.
 * Tile anatomy and flip keyframes adapted from React Bits "SplitFlapText"
 * by David Haz (reactbits.dev), MIT + Commons Clause, restyled for Flight AA21.
 *
 * React renders the tiles once, with the real text, so the board reads with
 * scripts off and costs almost nothing to hydrate. The two moving leaves of
 * each tile are added by the engine only when the board starts flipping. The flipping runs in
 * flapEngine.ts, one loop for the whole board, writing straight to the DOM.
 */

import { memo } from "react";

export const padFlap = (text: string, width: number) => text.slice(0, width).padEnd(width, " ");

type Props = {
  text: string;
  width: number;
  /** ms after the board starts */
  startAt: number;
  flips: number;
  field?: string;
};

function SplitFlapImpl({ text, width, startAt, flips, field }: Props) {
  if (process.env.NODE_ENV !== "production" && text.length > width) {
    console.warn(`Board text "${text}" is longer than its ${width}-tile column and will be cut. Widen the column in content/profile.ts.`);
  }
  const padded = padFlap(text, width);
  return (
    <span className="flap" aria-hidden="true" data-flap={padded} data-start={startAt} data-flips={flips} data-field={field}>
      {padded.split("").map((c, i) => (
        <span className="flap-tile" key={i}>
          <span className="flap-half flap-half--top">
            <span className="flap-char">{c}</span>
          </span>
          <span className="flap-half flap-half--bottom">
            <span className="flap-char">{c}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

export const SplitFlap = memo(SplitFlapImpl);
