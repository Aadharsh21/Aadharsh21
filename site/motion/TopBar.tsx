import { person } from "@/content/profile";
import { PlaneIcon } from "@/components/icons";

/**
 * The bar at the top of every screen. The status pill reads like a flight tracker;
 * in phase 2 its phase, place and altitude follow the scroll.
 */
export function TopBar() {
  return (
    <header
      id="topbar"
      className="intro-fade fixed inset-x-0 top-0 z-50 flex h-[var(--bar-h)] items-center justify-between gap-4 px-[var(--gutter)]"
    >
      <a
        href="#departures"
        className="flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-cloud"
        aria-label={`${person.nameLines[0]}, back to the top`}
      >
        <PlaneIcon className="size-4 -rotate-45 text-taxi-night" />
        {person.nameLines[0]}
      </a>

      <p
        className="pill pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-hairline bg-night/70 px-4 py-2 font-data text-[0.875rem] font-medium tracking-[0.05em] text-cloud-dim backdrop-blur-md sm:flex"
        aria-label="Aadharsh is at the gate in Madurai"
      >
        <span className="text-cloud">{person.flight}</span>
        <span aria-hidden className="size-1 rounded-full bg-cloud-faint" />
        <span>AT GATE</span>
        <span aria-hidden className="size-1 rounded-full bg-cloud-faint" />
        <span>MADURAI</span>
        <span aria-hidden className="hidden size-1 rounded-full bg-cloud-faint md:block" />
        <span className="tabular hidden md:inline">0 FT</span>
      </p>

      <a
        href={`mailto:${person.email}`}
        className="link flex min-h-11 items-center text-[0.9375rem] font-medium text-cloud"
      >
        Email me
      </a>
    </header>
  );
}
