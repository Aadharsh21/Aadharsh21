import { Departures } from "@/chapters/01-Departures";
import { Takeoff } from "@/chapters/02-Takeoff";
import { Climb } from "@/chapters/03-Climb";
import { Ground } from "@/chapters/Ground";
import { StandIns } from "@/chapters/Stand-ins";
import { TopBar } from "@/motion/TopBar";

export default function Page() {
  return (
    <>
      <TopBar />
      <main>
        <Ground>
          <Departures />
          <Takeoff />
        </Ground>
        <Climb />
        <StandIns />
      </main>
    </>
  );
}
