import { createContext, useContext } from "react";
import type { CueName } from "../../lib/audio";
import type { PlaybackClock } from "../../hooks/useWrappedPlayback";

export type WrappedCtx = {
  clock: PlaybackClock;
  reducedMotion: boolean;
  /** play a one-shot sound cue (no-op until the user has interacted / muted) */
  cue: (name: CueName) => void;
};

export const WrappedContext = createContext<WrappedCtx | null>(null);

export function useWrapped(): WrappedCtx {
  const ctx = useContext(WrappedContext);
  if (!ctx) throw new Error("useWrapped must be used inside <WrappedExperience>");
  return ctx;
}
