/*
 * Chapters 2 to 9 as plain, readable sections straight from content/profile.ts.
 * They are the no-script reading of the story and the stand-ins until each
 * chapter's scene is built (phases 2 to 6). Each phase replaces one of these.
 */

import {
  chapterAttrs,
  type ChapterId,
  hackathons,
  landing,
  offDuty,
  person,
  skills,
} from "@/content/profile";

// Stand-ins keep their own background until their scenes are built; the sky engine
// still sets the pill and top bar colors from their data-sky.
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
  id: ChapterId;
  tone: keyof typeof sky;
  title: string;
  children: React.ReactNode;
}) {
  const dark = tone === "night" || tone === "midnight";
  return (
    <section {...chapterAttrs(id)} aria-labelledby={`${id}-h`} className={`${sky[tone]} chapter-standin px-[var(--gutter)] py-[clamp(4rem,12vh,8rem)]`}>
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
