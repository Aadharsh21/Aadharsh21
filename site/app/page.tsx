import { Departures } from "@/chapters/01-Departures";
import { StandIns } from "@/chapters/Stand-ins";
import { TopBar } from "@/motion/TopBar";

export default function Page() {
  return (
    <>
      <TopBar />
      <main>
        <Departures />
        <StandIns />
      </main>
    </>
  );
}
