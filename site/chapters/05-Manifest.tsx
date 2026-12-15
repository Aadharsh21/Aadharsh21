/*
 * Chapter 5: the manifest (cloud white).
 *
 * The daylight of the cruise thins into cloud white as you come in, and the contrail keeps
 * going: it drops into the top edge of each project's frame just before the demo starts.
 * One project per screen, each shown as its interface. Nothing pins: each demo plays as you
 * scroll past it and is finished by the time the frame reaches the middle of the screen.
 *
 * Every demo is server-rendered in its finished state. That is what reduced motion, no
 * script and the first paint show; ManifestScene builds timelines that end on exactly it.
 * The demos are illustrations of how each project works, and their captions say so.
 */

import { chapterAttrs, mlProjects, projects, type Project } from "@/content/profile";
import { CopyCommand } from "@/components/CopyCommand";
import { WK_TALL, WK_WIDE, type WkGeo } from "@/components/manifestGeo";
import { ManifestScene } from "./ManifestScene";

const pad = (n: number) => String(n).padStart(2, "0");

export function Manifest() {
  return (
    <section {...chapterAttrs("manifest")} aria-labelledby="manifest-h" className="manifest">
      <ManifestScene />
      <header className="pm-head">
        <h2 id="manifest-h" className="pm-title font-display">
          The manifest
        </h2>
        <p className="pm-lede">Five projects on board. Each one shows its work as you scroll past.</p>
        <ol className="pm-index" aria-label="Projects in this chapter">
          {projects.map((p, i) => (
            <li key={p.id}>
              <a className="pm-index-link" href={`#p-${p.id}`}>
                <span className="pm-index-n">{pad(i + 1)}</span>
                {p.name}
              </a>
            </li>
          ))}
        </ol>
      </header>

      {projects.map((p, i) => (
        <ProjectScreen key={p.id} p={p} n={i + 1} total={projects.length} />
      ))}

      <aside className="pm-ml" aria-labelledby="pm-ml-h">
        <h3 id="pm-ml-h" className="pm-ml-name">
          Also on board: {mlProjects.name.toLowerCase()}
        </h3>
        <p className="pm-ml-proof">{mlProjects.proof}</p>
        <p className="pm-meta">{mlProjects.stack.join(", ")}</p>
        <p className="pm-actions">
          {mlProjects.links.map((l, i) => (
            <a key={l.href} className={`btn ${i === 0 ? "btn-go" : "btn-ink"}`} href={l.href}>
              {l.label}
            </a>
          ))}
        </p>
      </aside>
    </section>
  );
}

function ProjectScreen({ p, n, total }: { p: Project; n: number; total: number }) {
  return (
    <article id={`p-${p.id}`} className="pm-item" data-side={n % 2 ? "left" : "right"} aria-labelledby={`p-${p.id}-h`}>
      <div className="pm-text">
        <h3 id={`p-${p.id}-h`} className="pm-name font-display">
          {p.name}
        </h3>
        <p className="pm-meta">
          {pad(n)} of {pad(total)}, {p.when}
        </p>
        <p className="pm-summary">{p.summary}</p>
        <ul className="pm-proof">
          {p.proof.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="pm-stack">{p.stack.join(", ")}</p>
        {p.copy ? <CopyCommand command={p.copy} /> : null}
        <p className="pm-actions">
          {p.links.map((l, i) => (
            <a key={l.href} className={`btn ${i === 0 ? "btn-go" : "btn-ink"}`} href={l.href}>
              {l.label}
            </a>
          ))}
        </p>
      </div>
      <figure className="pm-demo" data-demo={p.id}>
        <span className="pm-drop" aria-hidden="true" />
        <figcaption className="pm-cap">{CAPTIONS[p.id]}</figcaption>
        <div className="pm-frame">{DEMOS[p.id]}</div>
      </figure>
    </article>
  );
}

const CAPTIONS: Record<string, string> = {
  mutagate: "Illustration: a Mutagate comment on a pull request",
  reflex: "Illustration: a repeated task rerun by Reflex, plus its held-out eval",
  stealz: "Illustration: the Stealz math on one bag from two shops",
  keepers: "Illustration with sample frames: a five-shot burst, culled",
  whoknows: "Illustration: a question routed between teammates' agents",
};

/* ---------- Mutagate: the pull request comment ---------- */

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Mutagate() {
  return (
    <div className="mg">
      <div className="mg-bar">
        <span className="mg-avatar" aria-hidden="true">
          M
        </span>
        <span>
          <b>Mutagate</b> commented on this pull request
        </span>
        <span className="mg-status" aria-hidden="true">
          <span className="mg-s" data-s="0">
            Planting
          </span>
          <span className="mg-s" data-s="1">
            Survived
          </span>
          <span className="mg-s" data-s="2">
            Caught
          </span>
        </span>
      </div>
      <ol className="mg-steps">
        <li className="mg-step">
          <p className="mg-h">
            <span className="mg-n">1</span>Planted a bug in your change
          </p>
          <pre className="mg-code">
            <span className="mg-del">- if (total &gt; limit) return true;</span>
            <span className="mg-add">+ if (total &gt;= limit) return true;</span>
          </pre>
        </li>
        <li className="mg-step">
          <p className="mg-h">
            <span className="mg-n">2</span>Ran your tests. All passed, so the bug survived.
          </p>
        </li>
        <li className="mg-step">
          <p className="mg-h">
            <span className="mg-n">3</span>Wrote a test that catches it
          </p>
          <pre className="mg-code">
            {'test("equal to the limit is allowed", () => {\n  expect(isOverLimit(100, 100)).toBe(false);\n});'}
          </pre>
          <p className="mg-pass">
            <CheckIcon className="mg-check" />
            Fails on the bug. Passes on your code.
          </p>
        </li>
      </ol>
    </div>
  );
}

/* ---------- Reflex: the terminal, the token meter, the eval ---------- */

const RFX_CMD = "rfx bump the version to 1.6.0";

function Reflex() {
  return (
    <div className="rx">
      <div className="rx-term">
        <div className="rx-bar">Terminal</div>
        <pre className="rx-body">
          <span className="rx-line">
            <span className="rx-prompt" aria-hidden="true">
              ${" "}
            </span>
            <span className="rx-cmd" data-full={RFX_CMD}>
              {RFX_CMD}
            </span>
          </span>
          <span className="rx-out">Matched a saved, verified script</span>
          <span className="rx-out">package.json version set to 1.6.0</span>
          <span className="rx-out rx-done">Done, with no model call</span>
        </pre>
      </div>
      <div className="rx-meter">
        <span className="rx-meter-label">AI tokens this run</span>
        <span className="rx-zero">0</span>
      </div>
      <div className="rx-eval">
        <p className="rx-eval-h">Tokens across 12 held-out tasks</p>
        <div className="bar-row">
          <span className="bar-label">Without Reflex</span>
          <span className="bar-track">
            <span className="bar bar-quiet" style={{ width: "100%" }} />
          </span>
          <span className="bar-value">991K</span>
        </div>
        <div className="bar-row">
          <span className="bar-label">With Reflex</span>
          <span className="bar-track">
            <span className="bar bar-loud" style={{ width: `${(149 / 991) * 100}%` }} />
          </span>
          <span className="bar-value">149K</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Stealz: true total cost decides the winner ---------- */

const TAX = 0.086;
const OFFERS = [
  { id: "b", shop: "Shop B", price: 460, ship: 0 },
  { id: "a", shop: "Shop A", price: 450, ship: 15 },
] as const;
const money = (v: number) => `$${v.toFixed(2)}`;
const totalOf = (o: (typeof OFFERS)[number]) => Math.round((o.price * (1 + TAX) + o.ship) * 100) / 100;

function Stealz() {
  const [win, lose] = OFFERS;
  const gap = totalOf(lose) - totalOf(win);
  return (
    <div className="sz">
      <div className="sz-bar">
        <span>Same bag, two shops</span>
        <span className="sz-tax">Tax {(TAX * 100).toFixed(1)}%</span>
      </div>
      <div className="sz-head" aria-hidden="true">
        <span>Shop</span>
        <span>Price</span>
        <span>Shipping</span>
        <span>Tax</span>
        <span>Total</span>
      </div>
      <ol className="sz-list">
        {OFFERS.map((o, i) => (
          <li key={o.id} className="sz-row" data-row={o.id} data-win={i === 0 ? "true" : undefined}>
            <span className="sz-shop">
              {o.shop}
              {i === 0 ? <span className="sz-badge">Lowest total</span> : null}
            </span>
            <span className="sz-cell" data-k="Price">
              {money(o.price)}
            </span>
            <span className="sz-cell sz-ship" data-k="Shipping">
              {o.ship ? money(o.ship) : "Free"}
            </span>
            <span className="sz-cell sz-taxv" data-k="Tax">
              {money(Math.round(o.price * TAX * 100) / 100)}
            </span>
            <span className="sz-cell sz-total" data-k="Total" data-value={totalOf(o)}>
              {money(totalOf(o))}
            </span>
          </li>
        ))}
      </ol>
      <p className="sz-verdict">
        The higher price wins by {money(gap)} once shipping and tax are in.
      </p>
    </div>
  );
}

/* ---------- Keepers: a burst sorts itself ---------- */

type Frame = { id: string; keep: boolean; reason: string; closed: number[]; blur?: boolean; shift: number };
const FRAMES: Frame[] = [
  { id: "1", keep: false, reason: "2 of 5 people have eyes closed", closed: [1, 3], shift: 0 },
  { id: "2", keep: false, reason: "Motion blur", closed: [], blur: true, shift: 2 },
  { id: "3", keep: true, reason: "Sharpest, all eyes open", closed: [], shift: 1 },
  { id: "4", keep: false, reason: "1 of 5 people has eyes closed", closed: [4], shift: 1 },
  { id: "5", keep: false, reason: "Softer than the keeper", closed: [], blur: true, shift: -1 },
];

function Shot({ f }: { f: Frame }) {
  const xs = [26, 53, 80, 107, 134];
  return (
    <svg viewBox="0 0 160 120" className="kp-img" aria-hidden="true">
      <rect width="160" height="120" className="kp-sky" />
      <rect y="86" width="160" height="34" className="kp-ground" />
      <g className={f.blur ? "kp-blur" : undefined} transform={`translate(${f.shift} 0)`}>
        {xs.map((x, i) => (
          <g key={x}>
            <path d={`M${x - 12} 104 q0 -24 12 -24 q12 0 12 24 Z`} className="kp-body" />
            <circle cx={x} cy={66} r={9} className="kp-head" />
            {f.closed.includes(i) ? (
              <path d={`M${x - 4.5} 66 h3 M${x + 1.5} 66 h3`} className="kp-eye-shut" />
            ) : (
              <>
                <circle cx={x - 3} cy={65.5} r={1.3} className="kp-eye" />
                <circle cx={x + 3} cy={65.5} r={1.3} className="kp-eye" />
              </>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}

function Keepers() {
  return (
    <div className="kp">
      <div className="kp-bar">
        <span>Burst of 5</span>
        <span className="kp-count">1 keeper, 4 set aside</span>
      </div>
      <ol className="kp-grid">
        {FRAMES.map((f) => (
          <li key={f.id} className="kp-frame" data-keep={f.keep ? "true" : "false"}>
            <span className="kp-shot">
              <Shot f={f} />
              <span className="kp-scan" aria-hidden="true" />
            </span>
            <span className="kp-verdict">
              <b>{f.keep ? "Keep" : "Set aside"}</b>
              <span>{f.reason}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- WhoKnows: the question finds the one who knows ---------- */

const EDGES: [string, string][] = [
  ["you", "design"],
  ["you", "backend"],
  ["design", "infra"],
  ["backend", "infra"],
];

function WkGraph({ g, kind }: { g: WkGeo; kind: "wide" | "tall" }) {
  const at = (id: string) => g.nodes.find((n) => n.id === id)!;
  const you = at("you");
  const infra = at("infra");
  // the answer runs straight back from the agent who knows, stopping at each node's edge
  const len = Math.hypot(infra.x - you.x, infra.y - you.y);
  const ux = (infra.x - you.x) / len;
  const uy = (infra.y - you.y) / len;
  return (
    <svg viewBox={`0 0 ${g.w} ${g.h}`} className={`wk-graph wk-${kind}`} data-graph={kind} aria-hidden="true">
      {EDGES.map(([a, b]) => (
        <line key={a + b} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} className="wk-edge" />
      ))}
      <path d={`M${infra.x - ux * 18} ${infra.y - uy * 18} L${you.x + ux * 18} ${you.y + uy * 18}`} className="wk-answer" />
      <text x={g.answer.x} y={g.answer.y} textAnchor={g.answer.anchor} className="wk-answer-label">
        Answer
      </text>
      {g.nodes.map((n) => (
        <g key={n.id} className="wk-node" data-node={n.id}>
          <circle cx={n.x} cy={n.y} r={16} />
          {n.on ? <circle cx={n.x} cy={n.y} r={16} className="wk-ring" /> : null}
          <text x={n.lx} y={n.ly} textAnchor={n.anchor}>
            {n.label}
          </text>
        </g>
      ))}
      <text x={g.notMine.x} y={g.notMine.y} textAnchor={g.notMine.anchor} className="wk-tag" data-tag="design">
        Not mine
      </text>
      <text x={g.knows.x} y={g.knows.y} textAnchor={g.knows.anchor} className="wk-tag wk-tag-on" data-tag="infra">
        Knows this
      </text>
      <circle className="wk-msg" cx={infra.x} cy={infra.y} r={6} />
    </svg>
  );
}

function WhoKnows() {
  return (
    <div className="wk">
      <p className="wk-q">
        <span className="wk-q-label">Question</span>
        Who set up the staging database?
      </p>
      <WkGraph g={WK_WIDE} kind="wide" />
      <WkGraph g={WK_TALL} kind="tall" />
      <div className="wk-eval">
        <p className="rx-eval-h">Average wait for an answer, 1,050 simulated questions</p>
        <div className="bar-row">
          <span className="bar-label">Before</span>
          <span className="bar-track">
            <span className="bar bar-quiet" style={{ width: "100%" }} />
          </span>
          <span className="bar-value">41 min</span>
        </div>
        <div className="bar-row">
          <span className="bar-label">With WhoKnows</span>
          <span className="bar-track">
            <span className="bar bar-loud" style={{ width: `${(21 / 41) * 100}%` }} />
          </span>
          <span className="bar-value">21 min</span>
        </div>
      </div>
    </div>
  );
}

const DEMOS: Record<string, React.ReactNode> = {
  mutagate: <Mutagate />,
  reflex: <Reflex />,
  stealz: <Stealz />,
  keepers: <Keepers />,
  whoknows: <WhoKnows />,
};
