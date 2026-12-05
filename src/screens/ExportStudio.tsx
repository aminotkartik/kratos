/**
 * The export recorder page.
 *
 * Opened by `.tools/export-mp4.mjs` in a headless Chromium with a virtual clock
 * installed before boot. The harness starts the recorder through
 * `window.__export`, and this page renders the reel frame by frame and muxes
 * the MP4.
 *
 * `/export?preview` also gives a visible button, which is handy while working
 * on the encode: it records with the real clock unmanaged and reports what it
 * got.
 */
import { RecapReel } from "./RecapReel";
import { DEFAULT_EXPORT_HEIGHT, recordReel, type ExportProgress } from "../lib/mp4";
import { totalMs } from "../data/kratosWrapped";
import { useCallback, useEffect, useState } from "react";

type Listener = (p: ExportProgress) => void;
const listeners = new Set<Listener>();

/* the harness-facing API, installed once */
if (typeof window !== "undefined") {
  window.__export = {
    totalMs,
    progress: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    start: (opts) =>
      recordReel({
        ...opts,
        onProgress: (p) => listeners.forEach((l) => l(p)),
      }).then((r) => r.blob),
  };
}

export function ExportStudio() {
  const preview = new URLSearchParams(window.location.search).has("preview");
  return preview ? <PreviewControls /> : <RecapReel />;
}

/** Dev affordance only — the shipped recorder is driven by the harness. */
function PreviewControls() {
  const [p, setP] = useState<ExportProgress>({ phase: "idle", progress: 0, frame: 0, frames: 0 });
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => window.__export!.progress(setP), []);

  const run = useCallback(async () => {
    setError(null);
    try {
      const blob = await window.__export!.start({ height: DEFAULT_EXPORT_HEIGHT });
      setUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  return (
    <>
      <RecapReel />
      <div className="rl-export">
        <button onClick={run} disabled={p.phase === "video" || p.phase === "audio" || p.phase === "finishing"}>
          {p.phase === "idle" ? "Record MP4" : `${p.phase} ${Math.round(p.progress * 100)}%`}
        </button>
        {url && <a href={url} download="kratos-wrapped.mp4">Download</a>}
        {error && <span className="rl-export-err">{error}</span>}
      </div>
    </>
  );
}

export default ExportStudio;
