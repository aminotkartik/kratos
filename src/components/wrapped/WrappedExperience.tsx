import { useCallback, useEffect, useMemo, useState } from "react";
import { allPhotoUrls } from "../../data/assets";
import { chapters } from "../../data/kratosWrapped";
import { usePreload } from "../../hooks/usePreload";
import { useWrappedPlayback } from "../../hooks/useWrappedPlayback";
import { audio, type CueName } from "../../lib/audio";
import { CinemaFx, HudFrame } from "./Overlays";
import { WrappedContext } from "./PlaybackContext";
import { WrappedPlaybackControls } from "./WrappedPlaybackControls";
import { WrappedProgress } from "./WrappedProgress";
import { WrappedStage } from "./WrappedStage";
import { WrappedStandby } from "./WrappedStandby";

function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
}

export function WrappedExperience() {
  const { status, index, runId, start, toggle, next, prev, restart, goTo, clock } = useWrappedPlayback();
  const { ready, progress } = usePreload(allPhotoUrls);
  const reduced = useReducedMotion();

  const [muted, setMuted] = useState(false);
  const [forceHide, setForceHide] = useState(false);
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const cue = useCallback((n: CueName) => audio.cue(n), []);
  const ctx = useMemo(() => ({ clock, reducedMotion: reduced, cue }), [clock, reduced, cue]);

  const begin = useCallback(() => {
    audio.init(); // user gesture → unlocks sound
    start();
  }, [start]);

  const doRestart = useCallback(() => {
    audio.init();
    restart();
  }, [restart]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      audio.setMuted(!m);
      return !m;
    });
  }, []);

  const toggleFs = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  }, []);

  useEffect(() => {
    const on = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  /* #autostart in the URL begins playback as soon as assets are ready (silent until a click) */
  useEffect(() => {
    if (ready && status === "idle" && window.location.hash.includes("autostart")) start();
  }, [ready, status, start]);

  /* let the hum fade after the closing frame has settled */
  useEffect(() => {
    if (status !== "ended") return;
    const id = window.setTimeout(() => audio.stopDrone(), 4500);
    return () => window.clearTimeout(id);
  }, [status]);

  /* idle → auto-hide controls so recordings stay clean */
  useEffect(() => {
    let timer = 0;
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 2600);
    };
    wake();
    const evs = ["pointermove", "pointerdown", "keydown", "touchstart"] as const;
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      evs.forEach((e) => window.removeEventListener(e, wake));
      window.clearTimeout(timer);
    };
  }, []);

  /* keyboard */
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const onButton = (e.target as HTMLElement)?.tagName === "BUTTON";
      switch (k) {
        case " ":
        case "k":
          e.preventDefault();
          if (status === "idle") {
            if (ready) begin();
          } else if (status === "ended") doRestart();
          else toggle();
          break;
        case "enter":
          if (!onButton && status === "idle" && ready) begin();
          break;
        case "arrowright":
        case "n":
        case "l":
          next();
          break;
        case "arrowleft":
        case "p":
        case "j":
          prev();
          break;
        case "r":
          if (status === "idle") {
            if (ready) begin();
          } else doRestart();
          break;
        case "m":
          toggleMute();
          break;
        case "f":
          toggleFs();
          break;
        case "h":
          setForceHide((h) => !h);
          break;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === " ") e.preventDefault(); // stop focused buttons double-firing on Space
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [status, ready, begin, doRestart, toggle, next, prev, toggleMute, toggleFs]);

  const running = status === "playing" || status === "ended";
  const controlsHidden = forceHide || (idle && running);

  return (
    <WrappedContext.Provider value={ctx}>
      <main
        className={`wrapped-root ${status === "paused" ? "is-paused" : ""} ${reduced ? "reduced" : ""} ${controlsHidden ? "ui-hidden" : ""}`}
        data-status={status}
      >
        {status === "idle" ? <WrappedStandby ready={ready} progress={progress} onStart={begin} /> : <WrappedStage index={index} runId={runId} />}

        <CinemaFx pulse={index + runId * 20} />
        <HudFrame index={index} clock={clock} status={status} />
        <WrappedProgress index={index} clock={clock} active={status !== "idle"} onSeek={(i) => { if (status !== "idle") goTo(i); }} />

        {status !== "idle" && (
          <WrappedPlaybackControls
            status={status}
            hidden={controlsHidden}
            muted={muted}
            fullscreen={fullscreen}
            onToggle={toggle}
            onNext={next}
            onPrev={prev}
            onRestart={doRestart}
            onMute={toggleMute}
            onFullscreen={toggleFs}
          />
        )}
        <p className="sr-only" aria-live="polite">
          {status === "idle" ? "Kratos Racing Wrapped. Press start." : `Chapter ${index + 1} of ${chapters.length}: ${chapters[index].label}`}
        </p>
      </main>
    </WrappedContext.Provider>
  );
}
