import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildCards, identityBlock, type Card } from "../data/recap";
import { Aurora, palettes } from "../components/reel/Aurora";
import { FlowCanvas } from "../components/reel/FlowCanvas";
import { WrappedStage } from "../components/wrapped/WrappedStage";
import { WrappedContext } from "../components/wrapped/PlaybackContext";
import { WrappedProgress } from "../components/wrapped/WrappedProgress";
import { useWrappedPlayback } from "../hooks/useWrappedPlayback";
import { chapters } from "../data/kratosWrapped";
import { audio } from "../lib/audio";
import { shareRecap, shareCardFile } from "../lib/share";
import { useVideoExport } from "../hooks/useVideoExport";

/* ═══════════════════════════════════════════════════════════════════════════
   THE RECAP REEL — chaos, presented
   
   The original experience (12 cinematic scenes, sound design, primitives) runs
   untouched inside WrappedStage. What changes is the frame around it:

     · the reel's own chrome — back, now-playing chip, pause, progress
     · a palette per chapter, derived from the recap cards, so the colour field
       outside the scene flows with the story
     · Share this story / Next controls that match the reference
     · horizontal swipe and arrow keys to move between chapters

   Chapters advance on the master clock exactly as before, so the whole thing
   plays as one continuous reel.
   ═══════════════════════════════════════════════════════════════════════════ */

/** chapter id → palette, so the field outside the scene never fights the scene */
const chapterPalette: Record<string, keyof typeof palettes> = {
  ignition: "violet",
  numbers: "emerald",
  workshop: "ember",
  academics: "rose",
  phrase: "rose",
  deptwar: "ember",
  genre: "cobalt",
  hour: "cobalt",
  toxic: "rose",
  artist: "violet",
  champions: "emerald",
  finale: "emerald",
};

/** the recap card each chapter is showing, for the chip label and share caption */
const chapterCard: Record<string, string> = {
  numbers: "minutes",
  workshop: "workshop",
  academics: "damage",
  phrase: "phrase",
  genre: "genre",
  hour: "hour",
  deptwar: "blame",
  toxic: "toxic",
  artist: "artist",
  champions: "champions",
};

export function RecapReel() {
  const { status, index, runId, start, toggle, next, prev, goTo, restart, clock } = useWrappedPlayback();
  const cards = useMemo(() => buildCards(), []);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /** cinema mode: every control hides and the reel plays end to end */
  const [cinema, setCinema] = useState(false);
  /** the element we hand to the Fullscreen API, so "full screen" is literal */
  const rootRef = useRef<HTMLElement | null>(null);
  /* MP4 export: rendered by the server so the frames are the compositor's own */
  const video = useVideoExport();

  const chapter = chapters[index];
  const palette = palettes[chapterPalette[chapter.id] ?? "emerald"];
  const cardId = chapterCard[chapter.id];
  const card: Card | undefined = cardId ? cards.find((c) => c.id === cardId) : undefined;

  /* cinema mode: hide the UI, go true fullscreen, restart from the top, play through */
  const beginCinema = useCallback(() => {
    audio.init();
    setCinema(true);
    goTo(0);
    start();
    /* real fullscreen: drop the browser chrome and the desktop surround.
       Rejections (iOS Safari, permission policies) are fine — the CSS stage
       already fills the viewport on its own. */
    const el = rootRef.current;
    if (el && !document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    }
  }, [goTo, start]);

  /* leaving cinema on Escape or after a tap that is not a swipe */
  const exitCinema = useCallback(() => {
    setCinema(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  /* if fullscreen is dismissed by the browser (Esc, swipe away), keep the two
     states in sync rather than leaving controls hidden on a windowed stage */
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setCinema(false);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  /* the story starts on the first tap: audio only unlocks on a gesture */
  const begin = useCallback(() => {
    audio.init();
    if (status === "idle") start();
  }, [start, status]);

  /* tap once anywhere to begin */
  useEffect(() => {
    if (status !== "idle") return;
    const go = () => begin();
    window.addEventListener("pointerdown", go, { once: true });
    window.addEventListener("keydown", go, { once: true });
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
    };
  }, [status, begin]);

  /* keyboard: arrows scrub the story, space pauses */
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
          e.preventDefault();
          audio.init();
          next();
          break;
        case "ArrowLeft":
        case "ArrowUp":
          e.preventDefault();
          audio.init();
          prev();
          break;
        case " ":
          e.preventDefault();
          audio.init();
          toggle();
          break;
        case "r":
          audio.init();
          goTo(0);
          start();
          break;
        case "m":
          audio.setMuted(!audio.isMuted());
          break;
        case "Escape":
          setCinema(false);
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
          break;
        case "f":
          setCinema((c) => !c);
          break;
        case "h":
          setCinema((c) => !c);
          break;
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [next, prev, toggle, goTo, start]);

  /* horizontal swipe */
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    touch.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onUp = (e: React.PointerEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = t.x - e.clientX;
    const dy = t.y - e.clientY;
    const moved = Math.hypot(dx, dy);
    // a tap while watching brings the controls back — the only way out on a phone
    if (moved < 12 && performance.now() - t.t < 320) {
      if (cinema) exitCinema();
      return;
    }
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
      audio.init();
      if (dx > 0) next();
      else prev();
    }
  };

  const onShare = async () => {
    setBusy(true);
    audio.init();
    const idx = card ? cards.findIndex((c) => c.id === card.id) : -1;
    const res =
      card && idx >= 0
        ? await shareCardFile(`/api/card?i=${idx}`, card.shareCaption, `kratos-wrapped-${card.id}.png`)
        : await shareRecap({ text: `${identityBlock.team} · Wrapped ${identityBlock.wrappedLabel} — ${identityBlock.hashtag}` });
    setBusy(false);
    setToast(
      res === "shared"
        ? "Shared"
        : res === "downloaded"
          ? "Image saved · caption copied"
          : res === "copied"
            ? "Caption copied"
            : "Sharing not supported",
    );
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  /* the export panel reports back through the same toast the share path uses */
  useEffect(() => {
    if (!video.job) return;
    if (video.job.state === "ready") setToast("Video saved · MP4 with sound");
    else if (video.job.state === "unavailable") setToast("Video export is not set up here");
    else if (video.job.state === "error") setToast(video.job.error ?? "Export failed");
  }, [video.job?.state]);

  /* the chip reads like a now-playing line */
  const isLastChapter = index === chapters.length - 1;
  const chip = useMemo(() => {
    if (index === 0) return `Wrapped ${identityBlock.wrappedLabel}`;
    /* the closing chapter now carries the team name, since the finale card that
       used to do it is out of the sequence */
    if (index === chapters.length - 1) return `${identityBlock.team}`;
    return card ? card.kicker : chapter.label.toLowerCase();
  }, [chapter, card, index]);

  return (
    <WrappedContext.Provider value={{ clock, reducedMotion: false, cue: (n) => audio.cue(n) }}>
      <main
        ref={rootRef}
        className={`rl-root ${status === "paused" ? "is-paused" : ""} ${cinema ? "is-cinema" : ""}`}
        style={{ ["--ink" as string]: palette.ink, ["--accent" as string]: palette.accent }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (touch.current = null)}
      >
        {/* ── the 9:16 stage: everything lives inside this box ──
            The frame is locked to 9:16 in CSS, so the scene, the colour field
            and every control share one canvas and nothing can drift outside it.
            On a phone that canvas fills the screen; on anything else it is
            letterboxed rather than stretched into the wrong shape. */}
        <div className="rl-stage">
          {/* ── everything lives inside the 9:16 frame ──
              The colour field is clipped to the stage exactly like the story is,
              so the reel reads as one framed canvas rather than a background
              spilling into the letterbox. The strip outside the frame is the
              reel's own surround. */}
          <Aurora palette={palette} seed={index} />
          <FlowCanvas slide={index} paused={status === "paused"} />

          {/* the original experience, unchanged */}
          <div className="rl-scene">
            <WrappedStage index={index} runId={runId} />
          </div>

        {/* ── reel chrome ── */}
        {!cinema && <div className="rl-progress" aria-hidden="false">
          <WrappedProgress index={index} clock={clock} onSeek={goTo} active={status !== "idle"} />
        </div>}

        {!cinema && <header className="rl-top">
          <button className="rl-round" onClick={() => { audio.init(); prev(); }} aria-label="Previous chapter">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>

          <div className={`rl-chip ${index === 0 ? "muted" : ""}`}>{chip}</div>

          <button className="rl-round" onClick={() => { audio.init(); toggle(); }} aria-label={status === "paused" ? "Play" : "Pause"}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              {status === "paused" ? <path d="M8 5.5v13l11-6.5-11-6.5Z" /> : <path d="M8 5h3v14H8zM13 5h3v14h-3z" />}
            </svg>
          </button>
        </header>}

        {!cinema && status === "idle" && (
          <div className="rl-veil" role="button" tabIndex={0} onClick={begin}>
            <span className="rl-veil-kicker">Tap to start the reel</span>
            <span className="rl-veil-hint">Sound on · {chapters.length} chapters · arrow keys to scrub</span>
          </div>
        )}

        {!cinema && <footer className="rl-foot">
          <button className="rl-next" onClick={() => { audio.init(); isLastChapter ? restart() : next(); }} aria-label={isLastChapter ? "Replay" : "Next chapter"}>
            <span>{isLastChapter ? "Replay" : "Next"}</span>
            <i>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14m0 0 6-6m-6 6-6-6" />
              </svg>
            </i>
          </button>

          <button className="rl-share" onClick={onShare} disabled={busy}>
            {busy ? "Preparing…" : "Share this story"}
          </button>

          {/* The MP4 export. The render runs on the server: it lays the reel out
              at the video's own size and captures the compositor's frames, so
              nothing is ever dropped or duplicated. */}
          <a
            className={`rl-mp4 ${video.busy ? "is-busy" : ""}`}
            href={video.href ?? undefined}
            download={video.href ? "kratos-wrapped-2025-26.mp4" : undefined}
            onClick={(e) => {
              audio.init();
              if (video.href) return; // ready: let the download happen
              e.preventDefault();
              if (!video.busy) void video.start({ height: 960 });
            }}
            aria-label={video.href ? "Download the MP4" : "Export the reel as an MP4 with sound"}
            title={video.href ? "Download the MP4" : "Export as MP4 — video and sound"}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h9A1.5 1.5 0 0 1 16 6.5v11A1.5 1.5 0 0 1 14.5 19h-9A1.5 1.5 0 0 1 4 17.5v-11Z" />
              <path d="m16 9.5 4-2.2v9.4l-4-2.2" />
            </svg>
            <b>{video.href ? "Save MP4" : video.busy ? `${Math.round(video.job!.progress * 100)}%` : "MP4"}</b>
            {video.busy && <i style={{ transform: `scaleX(${video.job!.progress})` }} />}
          </a>

          <button className="rl-cinema" onClick={beginCinema} aria-label="Hide controls and play the reel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9V6a2 2 0 0 1 2-2h3M20 9V6a2 2 0 0 0-2-2h-3M4 15v3a2 2 0 0 0 2 2h3M20 15v3a2 2 0 0 1-2 2h-3" />
          </svg>
          </button>

          <button className="rl-sound" onClick={() => { audio.init(); audio.setMuted(!audio.isMuted()); }} aria-label="Toggle sound">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4Z" />
              <path d="M17 8.5a5 5 0 0 1 0 7" />
            </svg>
          </button>
        </footer>}

        {/* the only affordance in cinema mode: a quiet way back out */}
        {cinema && (
          <button className="rl-exit" onClick={exitCinema} aria-label="Show controls">
            Esc
          </button>
        )}

          {toast && <div className="rl-toast">{toast}</div>}
        </div>
      </main>
    </WrappedContext.Provider>
  );
}

export default RecapReel;
