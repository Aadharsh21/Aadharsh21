/*
 * Chapter 4: cruise over Tempe (daylight).
 *
 * The punch-through (pinned, scrubbed): from the night of the climb, the contrail rises
 * into the cloud deck, the screen floods white inside the cloud, and opens into bright
 * blue sky above a sea of cloud tops. From here text is ink on sky.
 * Then ASU and its coursework, the Boeing capstone (the contrail draws its trace from
 * requirement to test to procedure as you read), tracegate, and "Under the hood".
 */

import { capstone, chapterAttrs, education, person, systems } from "@/content/profile";
import { Dht, ParseTree, ProducerConsumer } from "@/components/diagrams";
import { CruiseScene } from "./CruiseScene";

const TRACE = [
  { id: "code", title: "Xen hypervisor C code", note: "My part: the arch folder and its steering files" },
  { id: "gen", title: "Generated with the Claude API", note: "Guided by the steering files" },
  { id: "req", title: "Safety requirement", note: null },
  { id: "spec", title: "Test specification", note: null },
  { id: "proc", title: "Test procedure", note: null },
] as const;

export function Cruise() {

  return (
    <section {...chapterAttrs("cruise", true)} aria-labelledby="cruise-h" className="cruise">
      <CruiseScene />
      <div className="cr-stage">
        <canvas className="cr-tops" aria-hidden="true" />
        <div className="cr-night" aria-hidden="true">
          <canvas className="cr-under" />
        </div>
        <div className="cr-trail" aria-hidden="true" />
        <div className="cr-white" aria-hidden="true">
          <canvas className="cr-wisps" />
        </div>
        <div className="cr-hero">
          <h2 id="cruise-h" className="cr-title font-display">
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="cr-title-line inline-block">Arizona State</span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="cr-title-line inline-block">University</span>
            </span>
          </h2>
          <p className="cr-sub">
            {education.degree}, {education.when}. {person.availability}
          </p>
        </div>
      </div>

      <div className="cr-body">
        <div className="cr-courses">
          <h3 className="cr-h3 font-display">Coursework</h3>
          <div className="cr-courses-body">
            {/* One line per group keeps the chapter short; the full list opens on demand. */}
            <dl className="cr-groups">
              {education.coursework.map((g) => (
                <div key={g.group} className="cr-group">
                  <dt>{g.group}</dt>
                  <dd className="cr-code">
                    {g.courses
                      .map((c) => c.split(" ").slice(0, 2).join(" ") + (c.includes("(Spring 2027)") ? " (Spring 2027)" : ""))
                      .join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
            <details className="cr-all">
              <summary>See all courses</summary>
              <dl className="cr-log">
                {education.coursework.map((g) => (
                  <div key={g.group} className="cr-log-row">
                    <dt>{g.group}</dt>
                    <dd>
                      <ul>
                        {g.courses.map((c) => {
                          const [code, ...rest] = c.split(" ");
                          const num = rest.shift();
                          return (
                            <li key={c}>
                              <span className="cr-code">
                                {code} {num}
                              </span>
                              <span>{rest.join(" ")}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
        </div>

        <div className="cr-boeing">
          <div className="cr-boeing-text">
            <h3 className="cr-h3 font-display">{capstone.heading}</h3>
            <p className="cr-meta">
              {capstone.role}, {capstone.when}
            </p>
            <p>{capstone.text}</p>
            <p>{capstone.mine}</p>
          </div>

          <div className="tr-flow">
            <svg className="tr-svg" viewBox="0 0 40 500" preserveAspectRatio="none" aria-hidden="true">
              <path id="tr-line" d="M20 18 V482" />
            </svg>
            <ol className="tr-nodes">
              {TRACE.map((n) => (
                <li key={n.id} className="tr-node" data-lit="true">
                  <span className="tr-dot" aria-hidden="true" />
                  <span className="tr-title">{n.title}</span>
                  {n.note ? <span className="tr-note">{n.note}</span> : null}
                </li>
              ))}
            </ol>
            <p className="tr-check" data-lit="true">
              Each artifact is validated against Boeing-authored references for accuracy and traceability.
            </p>
          </div>

          <aside className="tg" aria-labelledby="tg-h">
            <h4 id="tg-h" className="tg-title font-display">
              tracegate
            </h4>
            <p>{capstone.tool.text}</p>
            <ul className="tg-rows" aria-label="How tracegate decides">
              <li data-ok="true">
                <span>Requirement with a linked test</span>
                <span className="tg-verdict">Build passes</span>
              </li>
              <li data-ok="false">
                <span>Requirement with no test</span>
                <span className="tg-verdict">Build fails</span>
              </li>
            </ul>
            <a className="link tg-link" href={capstone.tool.href}>
              View the repo
            </a>
          </aside>
        </div>

        <div className="cr-systems">
          <h3 className="cr-h3 font-display">Under the hood</h3>
          <p className="cr-lede">Systems work from my coursework. The code stays private under course policy, so here is what each one does.</p>
          <div className="cr-diagrams">
            {systems.map((s) => (
              <figure key={s.id} className={`dg-card dg-${s.id}`}>
                <figcaption>
                  <span className="dg-name">{s.title}</span>
                  <span className="cr-code">{s.course}</span>
                  <span className="dg-text">{s.text}</span>
                </figcaption>
                {s.id === "kernel" ? <ProducerConsumer /> : s.id === "dht" ? <Dht /> : <ParseTree />}
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
