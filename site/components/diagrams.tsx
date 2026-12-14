/*
 * "Under the hood": three small diagrams of Aadharsh's systems coursework.
 * Server-rendered markup in its finished state (so it reads with scripts off and costs
 * nothing to hydrate); DiagramPlayer plays each one once when it comes into view.
 * Course code stays private; these show what each program does, not its source.
 */

import { PC_TALL, PC_WIDE, RING, TOKENS, TREE, type PcGeo } from "./diagramGeo";
import { DiagramPlayer } from "./DiagramPlayer";

function ProducerConsumerSvg({ geo, tag }: { geo: PcGeo; tag: "w" | "t" }) {
  const id = (k: string) => `pc${tag}-${k}`;
  const slotC = geo.slots.map((sl) => ({ x: sl.x + 22, y: sl.y + 22 }));
  const finalCounts: Record<string, string> = { empty: "3", full: "2", mutex: "1" };
  return (
    <svg viewBox={geo.view} className={`dg dg-pc-${tag}`} role="img" aria-labelledby={id("t")} data-diagram={`pc-${tag}`}>
      <title id={id("t")}>
        Two producers put items into a five-slot buffer and two consumers take them out. Semaphores count the empty and full
        slots and a mutex guards the buffer.
      </title>
      <path className="dg-wire" d={geo.wires} />
      <g className="dg-node">
        {geo.producers.map((r, i) => (
          <g key={`p${i}`}>
            <rect x={r.x} y={r.y} width={geo.box.w} height={geo.box.h} rx="10" />
            <text x={r.x + geo.box.w / 2} y={r.y + geo.box.h / 2 + 5}>
              PRODUCER {i + 1}
            </text>
          </g>
        ))}
        {geo.consumers.map((r, i) => (
          <g key={`c${i}`}>
            <rect x={r.x} y={r.y} width={geo.box.w} height={geo.box.h} rx="10" />
            <text x={r.x + geo.box.w / 2} y={r.y + geo.box.h / 2 + 5}>
              CONSUMER {i + 1}
            </text>
          </g>
        ))}
      </g>
      <g className="dg-buffer">
        {geo.slots.map((sl, i) => (
          <rect key={i} x={sl.x} y={sl.y} width="44" height="44" rx="8" />
        ))}
        <text x={geo.bufferLabel.x} y={geo.bufferLabel.y} className="dg-caption">
          BUFFER
        </text>
      </g>
      <g>
        {slotC.slice(0, 3).map((c, i) => (
          <circle key={i} id={id(`i${i + 1}`)} className={`pc-item ${id("item")}`} cx={c.x} cy={c.y} r="11" opacity={i === 0 ? 0 : 1} />
        ))}
      </g>
      <g className="dg-sem">
        {geo.sems.map((m) => {
          const label = (
            <>
              <text x={m.x} y={geo.semY[0]} className="dg-caption">
                {m.label}
              </text>
              <text id={id(m.id)} x={m.x} y={geo.semY[1]} className="dg-count">
                {finalCounts[m.id]}
              </text>
            </>
          );
          return m.id === "mutex" ? (
            <g key={m.id} id={id("mutex-box")} opacity="0.55">
              {label}
            </g>
          ) : (
            <g key={m.id}>{label}</g>
          );
        })}
      </g>
    </svg>
  );
}

/* 1. Producer-consumer: two producers and two consumers share a five-slot buffer, guarded by
      counting semaphores (empty, full) and a mutex. Wide layout, and a tall one for phones. */
export function ProducerConsumer() {
  return (
    <>
      <ProducerConsumerSvg geo={PC_WIDE} tag="w" />
      <ProducerConsumerSvg geo={PC_TALL} tag="t" />
      <DiagramPlayer kind="pc-w" />
      <DiagramPlayer kind="pc-t" />
    </>
  );
}

/* 2. Distributed hash table: six peers on a ring, split across two Linux servers.
      A UDP message hops successor to successor until it reaches the peer that owns the key. */
export function Dht() {
  return (
    <>
      <svg viewBox="136 0 368 290" className="dg" role="img" aria-labelledby="dht-t" data-diagram="dht">
        <title id="dht-t">
          Six peers on a ring across two Linux servers. A UDP message hops from peer to peer around the ring until it reaches
          the peer that holds the key.
        </title>
        <g className="dg-server">
          <rect x="150" y="20" width="166" height="240" rx="14" />
          <text x="164" y="250" className="dg-caption dg-left">
            LINUX SERVER 1
          </text>
          <rect x="324" y="20" width="166" height="240" rx="14" />
          <text x="476" y="250" className="dg-caption dg-right">
            LINUX SERVER 2
          </text>
        </g>
        <ellipse cx="320" cy="136" rx="100" ry="92" className="dg-wire" />
        {RING.map((p, i) => (
          <g key={i} id={`dht-peer-${i}`} className="dht-peer" data-on={i <= 3 ? "true" : "false"}>
            <circle cx={p.x} cy={p.y} r="17" />
            <text x={p.x} y={p.y + 5}>
              P{i + 1}
            </text>
          </g>
        ))}
        <g id="dht-msg" transform={`translate(${RING[3]!.x - 320} ${RING[3]!.y - 136})`}>
          <rect x="296" y="112" width="48" height="22" rx="6" className="dht-msg" transform="translate(0 -38)" />
          <text x="320" y="128" className="dht-msg-t" transform="translate(0 -38)">
            UDP
          </text>
        </g>
        <text id="dht-found" x="320" y="284" className="dg-caption">
          KEY FOUND AT P4
        </text>
      </svg>
      <DiagramPlayer kind="dht" />
    </>
  );
}

/* 3. Recursive descent: one line of code becomes a parse tree, top down, then types flow up. */
export function ParseTree() {
  return (
    <>
      <svg viewBox="124 0 500 300" className="dg dg-pt" role="img" aria-labelledby="pt-t" data-diagram="pt">
        <title id="pt-t">
          The line x = a + b * 2 is split into tokens and parsed top down into a tree: an assignment of x to a plus b times 2.
          Then types are checked and inferred bottom up, giving int.
        </title>
        <g className="pt-tokens">
          {TOKENS.map((t, i) => (
            <g key={i} className="pt-token">
              <rect x={150 + i * 44} y="6" width="36" height="30" rx="7" />
              <text x={168 + i * 44} y="27">
                {t}
              </text>
            </g>
          ))}
        </g>
        {TREE.filter((n) => n.parent).map((n) => {
          const p = TREE.find((x) => x.id === n.parent)!;
          return <path key={n.id} id={`pt-edge-${n.id}`} className="dg-wire" d={`M${p.x},${p.y + 16} L${n.x},${n.y - 16}`} />;
        })}
        {TREE.map((n) => (
          <g key={n.id}>
            <g id={`pt-node-${n.id}`} className="pt-node">
              <rect x={n.x - (n.label.length > 2 ? 36 : 20)} y={n.y - 16} width={n.label.length > 2 ? 72 : 40} height="32" rx="9" />
              <text x={n.x} y={n.y + 6}>
                {n.label}
              </text>
            </g>
            {n.type ? (
              <text id={`pt-type-${n.id}`} x={n.x + (n.label.length > 2 ? 44 : 28)} y={n.y + 5} className="pt-type">
                {n.type}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
      <DiagramPlayer kind="pt" />
    </>
  );
}
