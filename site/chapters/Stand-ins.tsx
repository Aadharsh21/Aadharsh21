/*
 * Chapters 2 to 9 as plain, readable sections straight from content/profile.ts.
 * They are the no-script reading of the story and the stand-ins until each
 * chapter's scene is built (phases 2 to 6). Each phase replaces one of these.
 */

import {
  capstone,
  dubai,
  education,
  hackathons,
  landing,
  mlProjects,
  offDuty,
  origin,
  person,
  projects,
  skills,
  systems,
} from "@/content/profile";

const sky = {
  night: "bg-night text-cloud",
  midnight: "bg-midnight text-cloud",
  day: "bg-sky text-ink",
  cloud: "bg-cloud text-ink",
} as const;

function Chapter({
  id,
  tone,
  title,
  children,
}: {
  id: string;
  tone: keyof typeof sky;
  title: string;
  children: React.ReactNode;
}) {
  const dark = tone === "night" || tone === "midnight";
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`${sky[tone]} chapter-standin px-[var(--gutter)] py-[clamp(4rem,12vh,8rem)]`}>
      <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-12">
        <h2
          id={`${id}-h`}
          className={`min-w-0 font-display text-[min(clamp(2.5rem,5.5vw,4.5rem),12vw)] leading-[0.92] font-[800] uppercase text-balance lg:col-span-5 ${dark ? "text-cloud" : "text-ink"}`}
        >
          {title}
        </h2>
        <div className={`flex min-w-0 max-w-[65ch] flex-col gap-6 lg:col-span-7 ${tone === "midnight" ? "text-cloud-sky" : dark ? "text-cloud-dim" : "text-ink"}`}>{children}</div>
      </div>
    </section>
  );
}

function Meta({ children }: { children: React.ReactNode }) {
  return <p className="text-[0.9375rem] opacity-90">{children}</p>;
}

export function StandIns() {
  return (
    <>
      <Chapter id="takeoff" tone="night" title="Takeoff from Madurai">
        <p className="text-[1.375rem] leading-[1.4] text-cloud">{origin.born}</p>
      </Chapter>

      <Chapter id="climb" tone="midnight" title={dubai.heading}>
        <p>
          {dubai.school} {dubai.languages}
        </p>
        {dubai.waypoints.map((w) => (
          <div key={w.id} className="flex flex-col gap-2 border-t border-cloud/15 pt-5">
            <h3 className="text-[1.25rem] font-medium text-cloud">
              {w.role}, {w.org}
            </h3>
            <Meta>{w.when}</Meta>
            <p>{w.text}</p>
          </div>
        ))}
      </Chapter>

      <Chapter id="cruise" tone="day" title={`${education.school}`}>
        <p className="text-[1.25rem] text-ink">
          {education.degree}, {education.when}.
        </p>
        <div className="flex flex-col gap-2 border-t border-ink/20 pt-5">
          <h3 className="text-[1.25rem] font-medium text-ink">{capstone.heading}</h3>
          <Meta>{capstone.when}</Meta>
          <p>{capstone.text}</p>
          <p>{capstone.mine}</p>
          <p>
            <a className="link font-medium text-ink" href={capstone.tool.href}>
              {capstone.tool.name}
            </a>
            : {capstone.tool.text}
          </p>
        </div>
        <ul className="flex flex-col gap-4 border-t border-ink/20 pt-5">
          {systems.map((s) => (
            <li key={s.id}>
              <h3 className="text-[1.125rem] font-medium text-ink">{s.title}</h3>
              <Meta>{s.course}</Meta>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
        <dl className="grid gap-4 border-t border-ink/20 pt-5">
          {education.coursework.map((g) => (
            <div key={g.group}>
              <dt className="font-medium text-ink">{g.group}</dt>
              <dd>{g.courses.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter id="manifest" tone="cloud" title="The manifest">
        {projects.map((p) => (
          <article key={p.id} className="flex flex-col gap-2 border-t border-ink/15 pt-5">
            <h3 className="font-display text-[2rem] leading-none font-[800] text-ink uppercase">{p.name}</h3>
            <Meta>
              {p.when}, {p.stack.join(", ")}
            </Meta>
            <p>{p.summary}</p>
            <ul className="list-disc pl-5">
              {p.proof.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="flex flex-wrap gap-x-5">
              {p.links.map((l) => (
                <a key={l.href} className="link font-medium text-taxi" href={l.href}>
                  {l.label}
                </a>
              ))}
            </p>
          </article>
        ))}
        <article className="flex flex-col gap-2 border-t border-ink/15 pt-5">
          <h3 className="text-[1.25rem] font-medium text-ink">{mlProjects.name}</h3>
          <Meta>{mlProjects.stack.join(", ")}</Meta>
          <p>{mlProjects.proof}</p>
          <p className="flex flex-wrap gap-x-5">
            {mlProjects.links.map((l) => (
              <a key={l.href} className="link font-medium text-taxi" href={l.href}>
                {l.label}
              </a>
            ))}
          </p>
        </article>
      </Chapter>

      <Chapter id="stopovers" tone="midnight" title="Stopovers">
        {hackathons.map((h) => (
          <div key={h.id} className="flex flex-col gap-2 border-t border-cloud/15 pt-5">
            <h3 className="text-[1.25rem] font-medium text-cloud">{h.event}</h3>
            <Meta>
              {h.when}
              {h.result ? `, ${h.result}` : ""}
            </Meta>
            {h.entries.map((e) => (
              <p key={e.project}>
                {e.href ? (
                  <a className="link font-medium text-cloud" href={e.href}>
                    {e.project}
                  </a>
                ) : (
                  <span className="font-medium text-cloud">{e.project}</span>
                )}
                : {e.text} {e.part}
              </p>
            ))}
          </div>
        ))}
      </Chapter>

      <Chapter id="skills" tone="day" title="Crew license">
        <dl className="grid gap-5">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="font-medium text-ink">{s.group}</dt>
              <dd>{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter id="cabin" tone="midnight" title="Off duty">
        <div>
          <h3 className="font-medium text-cloud">{offDuty.music.heading}</h3>
          <p>
            {offDuty.music.artists.join(", ")}. {offDuty.music.played}
          </p>
        </div>
        <div>
          <h3 className="font-medium text-cloud">{offDuty.football.heading}</h3>
          <p>{offDuty.football.text}</p>
        </div>
        <div>
          <h3 className="font-medium text-cloud">{offDuty.photography.heading}</h3>
          <p>{offDuty.photography.text}</p>
        </div>
        <div>
          <h3 className="font-medium text-cloud">{offDuty.food.heading}</h3>
          <p>{offDuty.food.text}</p>
        </div>
      </Chapter>

      <Chapter id="landing" tone="night" title={landing.heading}>
        <p className="text-[1.25rem] text-cloud">{landing.text}</p>
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-go" href={`mailto:${person.email}`}>
            Email me
          </a>
          <a className="btn btn-quiet" href={person.resume.href} download={person.resume.fileName}>
            Download resume
          </a>
        </div>
        <p className="flex flex-wrap gap-x-6">
          <a className="link text-cloud" href={person.links.linkedin}>
            LinkedIn
          </a>
          <a className="link text-cloud" href={person.links.github}>
            GitHub
          </a>
          <span className="font-data text-[1rem] break-all">{person.email}</span>
        </p>
      </Chapter>

      <footer className="bg-night px-[var(--gutter)] py-8 text-[0.9375rem] text-cloud-faint">
        <p>
          {landing.footer}{" "}
          <a className="link text-cloud-dim" href={person.links.source}>
            View the source
          </a>
        </p>
      </footer>
    </>
  );
}
