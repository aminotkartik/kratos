import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { chapters, type ChapterId } from "../../data/kratosWrapped";
import { cueSchedule } from "../../lib/cues";
import { TransitionFx, WrappedChapter } from "./WrappedChapter";
import { useWrapped } from "./PlaybackContext";
import { WrappedIntro } from "./scenes/WrappedIntro";
import { WrappedStatReveal } from "./scenes/WrappedStatReveal";
import { WorkshopMontage } from "./scenes/WorkshopMontage";
import { AcademicDamage } from "./scenes/AcademicDamage";
import { WrappedPhrase } from "./scenes/WrappedPhrase";
import { DepartmentBattle } from "./scenes/DepartmentBattle";
import { TopGenre } from "./scenes/TopGenre";
import { ActiveHour } from "./scenes/ActiveHour";
import { ToxicRelationship } from "./scenes/ToxicRelationship";
import { TopArtist } from "./scenes/TopArtist";
import { WrappedAchievement } from "./scenes/WrappedAchievement";
import { WrappedOutro } from "./scenes/WrappedOutro";

const registry: Record<ChapterId, ComponentType> = {
  ignition: WrappedIntro,
  numbers: WrappedStatReveal,
  workshop: WorkshopMontage,
  academics: AcademicDamage,
  phrase: WrappedPhrase,
  deptwar: DepartmentBattle,
  genre: TopGenre,
  hour: ActiveHour,
  toxic: ToxicRelationship,
  artist: TopArtist,
  champions: WrappedAchievement,
  finale: WrappedOutro,
};

/** Fires the sound-design cues on the master clock (pause-safe, skip-safe). */
function useCueScheduler(index: number, runId: number) {
  const { clock, cue } = useWrapped();
  useEffect(() => {
    const events = cueSchedule[chapters[index].id];
    const fired = new Set<number>();
    cue("whoosh");
    let raf = 0;
    const loop = () => {
      if (!clock.isPaused()) {
        const t = clock.chapterMs() / 1000;
        events.forEach((e, i) => {
          if (!fired.has(i) && t >= e.at) {
            fired.add(i);
            if (t - e.at < 0.4) cue(e.cue);
          }
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [index, runId, clock, cue]);
}

export function WrappedStage({ index, runId }: { index: number; runId: number }) {
  const key = `${runId}-${index}`;
  const current = useRef({ k: key, i: index });
  const [prev, setPrev] = useState<{ k: string; i: number } | null>(null);

  useLayoutEffect(() => {
    if (current.current.k === key) return;
    setPrev(current.current);
    current.current = { k: key, i: index };
    const id = window.setTimeout(() => setPrev(null), 900);
    return () => window.clearTimeout(id);
  }, [key, index]);

  useCueScheduler(index, runId);

  const Cur = registry[chapters[index].id];
  const Prev = prev ? registry[chapters[prev.i].id] : null;

  return (
    <div className="stage">
      {prev && Prev && (
        <WrappedChapter key={prev.k} index={prev.i} leaving>
          <Prev />
        </WrappedChapter>
      )}
      <WrappedChapter key={key} index={index}>
        <Cur />
      </WrappedChapter>
      <TransitionFx key={`fx-${key}`} tx={chapters[index].tx} />
    </div>
  );
}
