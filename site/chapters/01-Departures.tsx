"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { boardColumns, boardRows, chapterAttrs, person, type BoardRow } from "@/content/profile";
import { padFlap, SplitFlap } from "@/components/SplitFlap";
import { runFlaps, setFlapText, type FlapField } from "@/components/flapEngine";
import { registerStatusFlipper } from "@/components/boardApi";
import { ArrowDownIcon, DownloadIcon, MailIcon, PlaneIcon } from "@/components/icons";

type Col = keyof typeof boardColumns;
const COLS: Col[] = ["time", "flight", "destination", "status"];

/*
 * Opening choreography (plan: The opening, timed).
 * Name: lead, 0ms, 700ms masked rise (CSS, so it paints without waiting for scripts).
 * Board: second beat from 150ms. Rows 55, 45, 40, 35ms apart; columns sweep left to right,
 * so the cascade reads as a diagonal wave, not a queue.
 * Boarding row (your flight): taxiway blue sweep, 300ms, as its last flap lands.
 * Buttons: 900ms, fade and 8px rise, 400ms. Top bar: fade only, with the name.
 * The sky and the intro line stay still.
 */
const BOARD_START = 150;
const ROW_OFFSET = [0, 55, 100, 140, 175];
const COL_OFFSET: Record<Col, number> = { time: 0, flight: 90, destination: 190, status: 320 };
const ROW_FLIPS = [3, 4, 4, 5, 6];
const FLIP_MS = 80;
const STAGGER_MS = 24;

function localClock(d = new Date()) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function Departures() {
  return (
    <section
      {...chapterAttrs("departures", true)}
      aria-labelledby="name"
      className="relative flex min-h-[100svh] flex-col px-[var(--gutter)] pt-[calc(var(--bar-h)+clamp(0.5rem,3.5vh,3.5rem))] pb-8"
    >
      <div className="hero-block grid gap-x-12 gap-y-5 sm:gap-y-7 xl:grid-cols-12 xl:items-end">
        <h1
          id="name"
          className="min-w-0 font-display text-[min(clamp(3.25rem,10vw,7rem),17vw,12svh)] leading-[0.86] font-[900] tracking-[0.005em] text-cloud uppercase xl:col-span-8"
        >
          {person.nameLines.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <span className="intro-rise inline-block" style={{ animationDelay: `${i * 80}ms` }}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-end lg:justify-between xl:col-span-4 xl:flex-col xl:items-start xl:justify-start xl:pb-[0.4rem]">
          <p className="max-w-[34ch] text-[1.125rem] leading-[1.5] text-cloud-dim">{person.intro}</p>
          <div className="intro-actions flex flex-wrap gap-3">
            <a className="btn btn-go" href={`mailto:${person.email}`}>
              <MailIcon className="size-5" />
              Email me
            </a>
            <a className="btn btn-quiet" href={person.resume.href} download={person.resume.fileName}>
              <DownloadIcon className="size-5" />
              Download resume
            </a>
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-col pt-[clamp(1rem,3vh,3rem)]">
        <Board />
        <div className="intro-foot mt-4 flex items-center justify-between gap-4 text-[0.9375rem] text-cloud-faint">
          <a href="#takeoff" className="flex min-h-11 items-center gap-2 text-cloud-dim">
            <ArrowDownIcon className="size-4" />
            Scroll to board
          </a>
          <span className="hidden text-right sm:block">Boarding at your local time</span>
        </div>
      </div>
    </section>
  );
}

function Clock() {
  const [now, setNow] = useState<string | null>(null);
  useLayoutEffect(() => {
    setNow(localClock());
    let interval: ReturnType<typeof setInterval> | undefined;
    const align = setTimeout(() => {
      setNow(localClock());
      interval = setInterval(() => setNow(localClock()), 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(align);
      if (interval) clearInterval(interval);
    };
  }, []);
  return <time className="tabular text-cloud">{now ?? "--:--"}</time>;
}

function Board() {
  const board = useRef<HTMLDivElement>(null);

  // Runs before the first client paint: blank the tiles, then flip them in.
  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    (window as unknown as { __aa21?: boolean }).__aa21 = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const departure = localClock(); // your flight leaves when the visitor arrives
    const aa21Row = el.querySelector<HTMLElement>(".tone-boarding");
    let aa21Settled = 0;

    const fields: FlapField[] = Array.from(el.querySelectorAll<HTMLElement>("[data-flap]")).map((f) => {
      const isAa21Time = f.dataset.field === "aa21-time";
      const to = isAa21Time ? padFlap(departure, boardColumns.time.width) : (f.dataset.flap ?? "");
      const blank = " ".repeat(to.length);
      setFlapText(f, blank);
      return {
        el: f,
        from: blank,
        to,
        startAt: BOARD_START + Number(f.dataset.start ?? 0),
        flips: Number(f.dataset.flips ?? 4),
        onSettle: f.closest(".tone-boarding")
          ? () => {
              aa21Settled += 1;
              if (aa21Settled >= COLS.length) aa21Row?.classList.add("is-boarding");
            }
          : undefined,
      };
    });

    el.dataset.board = "live";
    const stopIntro = runFlaps(fields, { flipMs: FLIP_MS, staggerMs: STAGGER_MS, reduced });

    // Your flight's status flips when the takeoff starts, and back when scrolling up.
    const statusField = aa21Row?.querySelector<HTMLElement>(".cell-status [data-flap]");
    let shown = statusField?.dataset.flap ?? "";
    let stopFlip: (() => void) | null = null;
    const unregister = registerStatusFlipper((text) => {
      if (!statusField) return;
      const to = padFlap(text, boardColumns.status.width);
      if (to === shown) return;
      stopIntro();
      stopFlip?.();
      const from = shown;
      shown = to;
      stopFlip = runFlaps([{ el: statusField, from, to, startAt: 0, flips: 3 }], {
        flipMs: 70,
        staggerMs: 22,
        reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    });

    return () => {
      stopIntro();
      stopFlip?.();
      unregister();
    };
  }, []);

  return (
    <div ref={board} className="board rounded-[0.875rem] border border-hairline bg-panel" data-board="waiting">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-hairline px-[var(--board-pad)] py-3.5">
        <h2 className="flex items-center gap-3 font-display text-[min(clamp(1.25rem,1.8vw,1.5rem),7vw)] font-[800] tracking-[0.04em] text-cloud uppercase">
          <PlaneIcon className="size-[1.1em] rotate-45 text-taxi-night" />
          Departures
        </h2>
        <p className="font-data text-[0.875rem] font-medium tracking-[0.04em] text-cloud-dim">
          <span className="hidden sm:inline">LOCAL TIME </span>
          <Clock />
        </p>
      </div>

      <div className="board-grid px-[var(--board-pad)] pt-3 pb-[calc(var(--board-pad)*0.75)]">
        <div className="board-cols board-row" aria-hidden>
          {COLS.map((c) => (
            <span key={c} className={`cell cell-${c} font-data text-[0.8125rem] font-medium tracking-[0.06em] text-cloud-faint`}>
              {boardColumns[c].label}
            </span>
          ))}
        </div>

        <ol className="board-rows" aria-label="Departures">
          {boardRows.map((row, r) => (
            <BoardLine key={row.id} row={row} r={r} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function BoardLine({ row, r }: { row: BoardRow; r: number }) {
  const isAa21 = row.tone === "boarding";
  return (
    <li className={`board-row tone-${row.tone}`}>
      <span className="sr-only">{row.spoken}</span>
      {COLS.map((c) => (
        <span key={c} className={`cell cell-${c}`}>
          <SplitFlap
            text={row[c]}
            width={boardColumns[c].width}
            startAt={(ROW_OFFSET[r] ?? 0) + COL_OFFSET[c]}
            flips={ROW_FLIPS[r] ?? 4}
            field={isAa21 && c === "time" ? "aa21-time" : undefined}
          />
        </span>
      ))}
    </li>
  );
}
