import { useMemo, type ReactNode } from "react";
import { chapters } from "../../data/kratosWrapped";
import { WrappedContext, useWrapped } from "./PlaybackContext";

/**
 * One layer of the cinematic stack. The current chapter gets an entrance
 * transition; the previous one stays underneath, frozen on its final state,
 * and plays an exit while the new chapter wipes over it.
 */
export function WrappedChapter({ index, leaving, children }: { index: number; leaving?: boolean; children: ReactNode }) {
  const ctx = useWrapped();
  const meta = chapters[index];
  // A leaving layer must not re-read the (reset) master clock — pin it to its end state.
  const value = useMemo(
    () =>
      leaving
        ? { ...ctx, clock: { chapterMs: () => meta.ms, totalMs: ctx.clock.totalMs, isPaused: ctx.clock.isPaused } }
        : ctx,
    [leaving, ctx, meta.ms],
  );
  return (
    <WrappedContext.Provider value={value}>
      <div className={`chapter tx-${meta.tx} ${leaving ? "leaving" : "chapter-in"}`} data-chapter={meta.id} aria-hidden={leaving || undefined}>
        {children}
      </div>
    </WrappedContext.Provider>
  );
}

/** Full-screen transition effects that sit above both layers. */
export function TransitionFx({ tx }: { tx: (typeof chapters)[number]["tx"] }) {
  return (
    <div className={`tx-fx fx-${tx}`} aria-hidden="true">
      {tx === "flash" && <div className="fx-flash" />}
      {(tx === "wipe" || tx === "flash") && <div className="fx-bar" />}
      {tx === "zoom" && <div className="fx-radial" />}
      {(tx === "glitch" || tx === "slice") &&
        Array.from({ length: 6 }, (_, i) => <div key={i} className="fx-slice" style={{ ["--i" as string]: i }} />)}
      {tx === "glitch" && <div className="fx-rgb" />}
    </div>
  );
}
