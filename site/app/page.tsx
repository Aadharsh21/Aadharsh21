import { Departures } from "@/chapters/01-Departures";
import { Takeoff } from "@/chapters/02-Takeoff";
import { Climb } from "@/chapters/03-Climb";
import { Cruise } from "@/chapters/04-Cruise";
import { Ground } from "@/chapters/Ground";
import { Manifest } from "@/chapters/05-Manifest";
import { Stopovers } from "@/chapters/06-Stopovers";
import { Skills } from "@/chapters/07-Skills";
import { Cabin } from "@/chapters/08-Cabin";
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
        <Cruise />
        <Manifest />
        <Stopovers />
        <Skills />
        <Cabin />
        <StandIns />
      </main>
    </>
  );
}
