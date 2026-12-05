import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Client for the MP4 export endpoint.
 *
 * The render happens on the server (a real Chromium, so the frames are the
 * compositor's own and never stutter), and this hook turns its progress into
 * something the button can show.
 */
export type VideoJob = {
  id: string;
  state: "queued" | "rendering" | "ready" | "error" | "unavailable";
  progress: number;
  frame: number;
  frames: number;
  height: number;
  fps: number;
  bytes?: number;
  error?: string;
  seconds: number;
};

export type VideoExport = {
  job: VideoJob | null;
  /** true while a job is queued or rendering */
  busy: boolean;
  start: (opts?: { height?: number }) => Promise<void>;
  reset: () => void;
  /** set once the file has been fetched, so the tap turns into a plain download */
  href: string | null;
};

const POLL_MS = 700;

export function useVideoExport(onDone?: (job: VideoJob) => void): VideoExport {
  const [job, setJob] = useState<VideoJob | null>(null);
  const [href, setHref] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const objectUrl = useRef<string | null>(null);

  const stopPolling = useCallback(() => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
  }, []);

  const reset = useCallback(() => {
    stopPolling();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    setHref(null);
    setJob(null);
  }, [stopPolling]);

  /** fetch the finished video once, so the download works offline and in-app */
  const collect = useCallback(
    async (j: VideoJob) => {
      const res = await fetch(`/api/video/${j.id}/file`);
      if (!res.ok) {
        setJob({ ...j, state: "error", error: "The file could not be fetched." });
        return;
      }
      const blob = await res.blob();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(blob);
      setHref(objectUrl.current);
      onDone?.(j);
    },
    [onDone],
  );

  const poll = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/video/${id}`, { cache: "no-store" });
        const j = (await res.json()) as VideoJob;
        setJob(j);
        if (j.state === "ready") {
          stopPolling();
          await collect(j);
        } else if (j.state === "error" || j.state === "unavailable") {
          stopPolling();
        }
      } catch {
        // a transient network blip: keep polling, the job is still running
      }
    },
    [collect, stopPolling],
  );

  const start = useCallback(
    async (opts?: { height?: number }) => {
      stopPolling();
      setHref(null);
      setJob({ id: "", state: "queued", progress: 0, frame: 0, frames: 0, height: 0, fps: 30, seconds: 0 });
      const q = new URLSearchParams();
      if (opts?.height) q.set("height", String(opts.height));
      try {
        const res = await fetch(`/api/video?${q}`, { method: "POST" });
        const j = (await res.json()) as VideoJob & { error?: string };
        if (!res.ok) {
          setJob({ ...j, id: j.id ?? "", progress: 0, frame: 0, frames: 0, height: 0, fps: 30, seconds: 0 });
          return;
        }
        setJob(j);
        timer.current = window.setInterval(() => void poll(j.id), POLL_MS);
      } catch {
        setJob({ id: "", state: "error", error: "Could not reach the renderer.", progress: 0, frame: 0, frames: 0, height: 0, fps: 30, seconds: 0 });
      }
    },
    [poll, stopPolling],
  );

  useEffect(() => {
    return () => {
      stopPolling();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, [stopPolling]);

  return {
    job,
    busy: job?.state === "queued" || job?.state === "rendering",
    start,
    reset,
    href,
  };
}
