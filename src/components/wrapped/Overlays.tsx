import { useEffect, useRef } from "react";
import { chapters, identity, totalMs } from "../../data/kratosWrapped";
import type { PlaybackClock } from "../../hooks/useWrappedPlayback";

/**
 * Chase / dither texture that sits over the artwork. Deliberately faint: the
 * dark canvas and the photography do the work, this only keeps flat areas from
 * banding. Transform-only, no filter animation.
 */
export function CinemaFx({ pulse }: { pulse: number }) {
  return (
    <div className="cinema-fx" aria-hidden="true">
      <div className="fx-grain" />
      <div className="fx-vignette" />
      <div className="fx-glow" key={pulse} />
    </div>
  );
}

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Spotify-style recap chrome: wordmark, chapter counter, elapsed time. */
export function HudFrame({ index, clock, status }: { index: number; clock: PlaybackClock; status: string }) {
  const tc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (tc.current) tc.current.textContent = fmt(status === "idle" ? 0 : clock.totalMs());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [clock, status]);

  const c = chapters[index];
  return (
    <div className={`hud ${status}`} aria-hidden="true">
      <div className="hud-l">
        <span className="hud-mark" />
        <b>{identity.teamShort}</b> WRAPPED
      </div>
      <div className="hud-r">
        <span ref={tc}>00:00</span>
        <em>
          {String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
        </em>
      </div>
      <span className="sr-only">{c.label}</span>
    </div>
  );
}

/** Bottom-right total, used by the standby screen. */
export const totalLabel = `${Math.round(totalMs / 1000)}s`;
