import { person } from "@/content/profile";
import { PlaneIcon } from "@/components/icons";
import { StatusPill } from "./StatusPill";

/** The bar at the top of every screen: home, the live flight status, and email one tap away. */
export function TopBar() {
  return (
    <header
      id="topbar"
      className="intro-fade fixed inset-x-0 top-0 z-50 flex text-cloud h-[var(--bar-h)] items-center justify-between gap-3 px-[var(--gutter)]"
    >
      <a
        href="#departures"
        className="flex min-h-11 min-w-11 items-center gap-2 text-[0.9375rem] font-medium"
        aria-label={`${person.nameLines[0]}, back to the top`}
      >
        <PlaneIcon className="size-4 -rotate-45 text-taxi-night" />
        <span className="hidden sm:inline">{person.nameLines[0]}</span>
      </a>

      <StatusPill />

      <a href={`mailto:${person.email}`} className="link flex min-h-11 items-center text-[0.9375rem] font-medium">
        Email me
      </a>
    </header>
  );
}
