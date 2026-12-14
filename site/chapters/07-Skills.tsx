/*
 * Chapter 7: skills (daylight). Night gives way to dawn on the way in.
 *
 * A crew license card with the four skill groups from the resume. The contrail runs down the
 * card as you scroll and a checkmark draws beside each group as it passes. Tools with a record
 * of where they were used are buttons: tap one and the card says where, with links back into
 * the flight. Logos are Simple Icons (CC0), served as one sprite; tools without an open logo
 * get a monogram.
 */

import { chapterAttrs, education, person, skills, skillUse } from "@/content/profile";
import { LOGO_IDS } from "@/components/logos";
import { SkillsScene } from "./SkillsScene";

const MONO: Record<string, string> = {
  SQL: "SQL",
  Verilog: "V",
  "C#": "C#",
  "REST APIs": "API",
  "SQL Server": "SQL",
  Oracle: "ORA",
  "AI agents": "AG",
  "Prompt engineering": "PE",
  LightGBM: "LGB",
  "Kernel modules": "KM",
  "Embedded C": "EC",
  FPGA: "FPGA",
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function Mark({ tool }: { tool: string }) {
  const id = LOGO_IDS[tool];
  if (id)
    return (
      <svg viewBox="0 0 24 24" className="sk-logo" aria-hidden="true">
        <use href={`/logos.svg#${id}`} />
      </svg>
    );
  return (
    <span className="sk-mono" aria-hidden="true" data-len={(MONO[tool] ?? tool.slice(0, 2)).length}>
      {MONO[tool] ?? tool.slice(0, 2)}
    </span>
  );
}

export function Skills() {
  return (
    <section {...chapterAttrs("skills")} aria-labelledby="skills-h" className="skills">
      <SkillsScene />
      <div className="sk-inner">
        <header className="sk-head">
          <h2 id="skills-h" className="sk-title font-display">
            Skills
          </h2>
          <p className="sk-lede">Everything on the resume, on one card. Tap a tool with an outline to see where I used it.</p>
        </header>

        <div className="sk-card" data-card>
          <span className="sk-rail" aria-hidden="true" />
          <div className="sk-card-top">
            <p className="sk-label">Crew license</p>
            <p className="sk-name font-display">{person.name}</p>
            <p className="sk-holder">
              {education.degree}, {education.when}
            </p>
          </div>
          <ol className="sk-groups">
            {skills.map((g) => (
              <li key={g.group} className="sk-group">
                <div className="sk-group-head">
                  <svg viewBox="0 0 24 24" className="sk-check" aria-hidden="true">
                    <circle cx="12" cy="12" r="10.5" className="sk-check-ring" />
                    <path d="m7.5 12.5 3 3 6-6.5" className="sk-check-tick" />
                  </svg>
                  <h3 className="sk-group-name">{g.group}</h3>
                  <span className="sk-count">{g.items.length}</span>
                </div>
                <ul className="sk-tools">
                  {g.items.map((t) => {
                    const uses = skillUse[t];
                    return (
                      <li key={t}>
                        {uses ? (
                          <button
                            type="button"
                            className="sk-tool sk-tool-btn"
                            aria-pressed="false"
                            aria-controls={`sk-use-${slug(g.group)}`}
                            data-tool={t}
                          >
                            <Mark tool={t} />
                            {t}
                          </button>
                        ) : (
                          <span className="sk-tool">
                            <Mark tool={t} />
                            {t}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div className="sk-use" id={`sk-use-${slug(g.group)}`} aria-live="polite">
                  <div className="sk-use-inner">
                    {/* Filled in from the template below when a tool is tapped */}
                    <p className="sk-use-line" />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* Where each tool was used, served once for the card to read from */}
      <div id="sk-uses" hidden>
        {Object.entries(skillUse).map(([t, uses]) => (
          <p key={t} data-for={t}>
            <b>{t}</b>
            <span>Used in </span>
            {uses.map((u, i) => (
              <span key={u.label}>
                {u.href ? (
                  <a className="link" href={u.href}>
                    {u.label}
                  </a>
                ) : (
                  u.label
                )}
                {i < uses.length - 2 ? ", " : i === uses.length - 2 ? " and " : ""}
              </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
