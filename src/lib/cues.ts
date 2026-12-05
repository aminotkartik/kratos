import type { CueName } from "./audio";
import type { ChapterId } from "../data/kratosWrapped";
import { chapters, statSlides, workshopHoldAt, workshopMontage } from "../data/kratosWrapped";

export type CueEvent = { at: number; cue: CueName };

const statStep = (chapters.find((c) => c.id === "numbers")!.ms / 1000 - 0.9) / statSlides.length;

const rep = (cue: CueName, start: number, step: number, n: number): CueEvent[] =>
  Array.from({ length: n }, (_, i) => ({ at: start + i * step, cue }));

/** Sound-design schedule per chapter (seconds from chapter start). */
export const cueSchedule: Record<ChapterId, CueEvent[]> = {
  ignition: [{ at: 0.1, cue: "ignite" }, { at: 3.0, cue: "hit" }, { at: 3.1, cue: "sting" }],
  numbers: rep("hit", 0.45, statStep, statSlides.length),
  /* one tick per montage cut (the cuts now hold 3.74s each); the two hits land
     with the headline slam and the all-nighters counter */
  workshop: [
    ...rep("tick", workshopMontage.start + 0.05, workshopMontage.cut, workshopMontage.frames),
    { at: workshopHoldAt + 0.05, cue: "hit" },
    { at: workshopHoldAt + 1.55, cue: "hit" },
  ],
  academics: [{ at: 1.4, cue: "alarm" }, { at: 3.3, cue: "hit" }],
  phrase: [{ at: 0.5, cue: "ping" }, { at: 3.6, cue: "ping" }],
  deptwar: [{ at: 0.5, cue: "hit" }, { at: 2.3, cue: "sting" }, ...rep("tick", 3.4, 0.4, 4)],
  genre: [{ at: 0.0, cue: "riser" }, { at: 1.15, cue: "hit" }],
  hour: [...rep("tick", 0.3, 0.1, 14), { at: 1.65, cue: "hit" }, { at: 3.1, cue: "whoosh" }],
  toxic: [{ at: 0.5, cue: "ping" }, { at: 2.3, cue: "alarm" }],
  artist: [{ at: 0.4, cue: "hit" }, { at: 1.3, cue: "sting" }],
  champions: [{ at: 0.1, cue: "riser" }, { at: 0.8, cue: "sting" }, { at: 2.0, cue: "hit" }, { at: 4.5, cue: "hit" }, { at: 5.5, cue: "riser" }, { at: 6.3, cue: "sting" }],
  finale: [{ at: 0.5, cue: "ping" }, { at: 1.5, cue: "ping" }, { at: 2.5, cue: "ping" }, { at: 3.9, cue: "sting" }],
};
