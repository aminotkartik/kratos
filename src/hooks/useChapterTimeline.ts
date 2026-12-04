import { useEffect, useRef, useState } from "react";
import { useWrapped } from "../components/wrapped/PlaybackContext";

export const ease = {
  linear: (t: number) => t,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  outQuart: (t: number) => 1 - Math.pow(1 - t, 4),
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inCubic: (t: number) => t * t * t,
};

export type Keyframe = { at: number; value: number; ease?: keyof typeof ease };

/** Seconds elapsed inside the chapter, re-rendered every frame (use sparingly). */
export function useChapterTime(): number {
  const { clock } = useWrapped();
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setT(clock.chapterMs() / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [clock]);
  return t;
}

/**
 * A value driven by chapter time through keyframes (times in seconds).
 * Frozen automatically when playback is paused; jumps to the end value when the
 * user prefers reduced motion.
 */
export function useTimeline(frames: Keyframe[], reducedFinal = true): number {
  const { clock, reducedMotion } = useWrapped();
  const framesRef = useRef(frames);
  framesRef.current = frames;
  const last = frames[frames.length - 1].value;
  const [v, setV] = useState(reducedMotion && reducedFinal ? last : frames[0].value);

  useEffect(() => {
    if (reducedMotion && reducedFinal) {
      setV(last);
      return;
    }
    let raf = 0;
    let prev = NaN;
    const loop = () => {
      const t = clock.chapterMs() / 1000;
      const f = framesRef.current;
      let val = f[0].value;
      if (t >= f[f.length - 1].at) val = f[f.length - 1].value;
      else if (t > f[0].at) {
        for (let i = 0; i < f.length - 1; i++) {
          if (t >= f[i].at && t < f[i + 1].at) {
            const p = (t - f[i].at) / (f[i + 1].at - f[i].at);
            const e = ease[f[i + 1].ease ?? "inOutCubic"](p);
            val = f[i].value + (f[i + 1].value - f[i].value) * e;
            break;
          }
        }
      }
      if (val !== prev) {
        prev = val;
        setV(val);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [clock, reducedMotion, reducedFinal, last]);

  return v;
}

/** Rolling counter: 0 → target between `from` and `to` seconds. */
export function useCounter(target: number, from = 0, to = 1.4, easing: keyof typeof ease = "outQuart"): number {
  return useTimeline([
    { at: from, value: 0 },
    { at: to, value: target, ease: easing },
  ]);
}

/** Which discrete step (0…count-1) is active at this moment of the chapter. */
export function useStep(count: number, startSec: number, stepSec: number): number {
  const v = useTimeline(
    [
      { at: startSec, value: 0 },
      { at: startSec + 0.0001, value: 0, ease: "linear" },
      { at: startSec + stepSec * count, value: count, ease: "linear" },
    ],
    false,
  );
  return Math.max(0, Math.min(count - 1, Math.floor(v)));
}
