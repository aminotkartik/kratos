import { useEffect, useRef } from "react";
import { chapters, identity, totalMs } from "../../data/kratosWrapped";
import type { PlaybackClock } from "../../hooks/useWrappedPlayback";

/** Film grain, light leaks, scanlines and vignette. Pure CSS, transform/opacity only. */
export function CinemaFx({ pulse }: { pulse: number }) {
  return (
    <div className="cinema-fx" aria-hidden="true">
      <div className="fx-leaks">
        <i className="leak-a" />
        <i className="leak-b" />
        <i className="leak-c" key={pulse} />
      </div>
      <div className="fx-scan" />
      <div className="fx-grain" />
      <div className="fx-vignette" />
    </div>
  );
}

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const f = Math.floor((ms % 1000) / 41.67); // 24fps frame counter
  return `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
};

/** Racing HUD frame — corner brackets, REC timecode, chapter readout. */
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
      <i className="hc hc-tl" />
      <i className="hc hc-tr" />
      <i className="hc hc-bl" />
      <i className="hc hc-br" />
      <div className="hud-l mono">
        <b>{identity.teamShort}</b> ▸ WRAPPED {identity.wrappedLabel}
      </div>
      <div className="hud-r mono">
        <span className={`rec ${status === "playing" ? "on" : ""}`} /> {status === "paused" ? "PAUSED" : "REC"} <span ref={tc}>00:00:00:00</span>
        <em>
          CH {String(index + 1).padStart(2, "0")}/{chapters.length} · {c.label}
        </em>
      </div>
      <span className="hud-total mono">{Math.round(totalMs / 1000)}S CUT</span>
    </div>
  );
}
