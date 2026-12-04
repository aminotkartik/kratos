import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chapters, chapterStartMs, totalMs } from "../data/kratosWrapped";

export type PlaybackStatus = "idle" | "playing" | "paused" | "ended";

export type PlaybackClock = {
  /** ms elapsed inside the current chapter (frozen while paused) */
  chapterMs: () => number;
  /** ms elapsed across the entire experience */
  totalMs: () => number;
  /** true while the timeline is frozen */
  isPaused: () => boolean;
};

export type Playback = {
  status: PlaybackStatus;
  index: number;
  /** increments on every (re)start so chapters fully remount */
  runId: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  restart: () => void;
  goTo: (i: number) => void;
  clock: PlaybackClock;
};

/**
 * The master clock. One rAF loop owns time; every chapter, counter and the
 * progress bar read from it so pausing/skipping keeps everything in sync —
 * independent of how quickly any asset loaded.
 */
export function useWrappedPlayback(): Playback {
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [index, setIndex] = useState(0);
  const [runId, setRunId] = useState(0);

  const statusRef = useRef<PlaybackStatus>("idle");
  const indexRef = useRef(0);
  const chapterMsRef = useRef(0);

  const setStatusBoth = useCallback((s: PlaybackStatus) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  const goTo = useCallback((i: number) => {
    const clamped = Math.max(0, Math.min(chapters.length - 1, i));
    indexRef.current = clamped;
    chapterMsRef.current = 0;
    setIndex(clamped);
  }, []);

  /* master loop */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Use true elapsed time so the master clock stays locked to CSS animations even on a
      // slow machine; only swallow the huge gap left by a backgrounded tab.
      const raw = now - last;
      const dt = raw > 1000 ? 16 : raw;
      last = now;
      if (statusRef.current === "playing") {
        chapterMsRef.current += dt;
        const dur = chapters[indexRef.current].ms;
        if (chapterMsRef.current >= dur) {
          if (indexRef.current < chapters.length - 1) {
            goTo(indexRef.current + 1);
          } else {
            chapterMsRef.current = dur;
            setStatusBoth("ended");
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [goTo, setStatusBoth]);

  const start = useCallback(() => {
    setRunId((r) => r + 1);
    goTo(0);
    setStatusBoth("playing");
  }, [goTo, setStatusBoth]);

  const pause = useCallback(() => {
    if (statusRef.current === "playing") setStatusBoth("paused");
  }, [setStatusBoth]);

  const resume = useCallback(() => {
    if (statusRef.current === "paused") setStatusBoth("playing");
  }, [setStatusBoth]);

  const toggle = useCallback(() => {
    const s = statusRef.current;
    if (s === "playing") setStatusBoth("paused");
    else if (s === "paused") setStatusBoth("playing");
    else start();
  }, [setStatusBoth, start]);

  const next = useCallback(() => {
    if (statusRef.current === "idle") return;
    if (indexRef.current < chapters.length - 1) {
      goTo(indexRef.current + 1);
      if (statusRef.current === "ended") setStatusBoth("playing");
    }
  }, [goTo, setStatusBoth]);

  const prev = useCallback(() => {
    if (statusRef.current === "idle") return;
    if (chapterMsRef.current > 1800 || indexRef.current === 0) {
      setRunId((r) => r + 1); // restart this chapter
      goTo(indexRef.current);
    } else {
      goTo(indexRef.current - 1);
    }
    if (statusRef.current === "ended") setStatusBoth("playing");
  }, [goTo, setStatusBoth]);

  const restart = useCallback(() => {
    setRunId((r) => r + 1);
    goTo(0);
    setStatusBoth("playing");
  }, [goTo, setStatusBoth]);

  const clock = useMemo<PlaybackClock>(
    () => ({
      chapterMs: () => chapterMsRef.current,
      totalMs: () => Math.min(totalMs, chapterStartMs[indexRef.current] + chapterMsRef.current),
      isPaused: () => statusRef.current !== "playing",
    }),
    [],
  );

  return { status, index, runId, start, pause, resume, toggle, next, prev, restart, goTo, clock };
}
