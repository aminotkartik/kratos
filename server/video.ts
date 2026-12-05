/**
 * MP4 export jobs.
 *
 * The reel can only be turned into a video by the compositor that draws it, so
 * an export is a real Chromium rendering a real page, not a server-side
 * reimplementation. This module runs those renders as background jobs:
 *
 *   POST /api/video            → { id }            start an export
 *   GET  /api/video/:id        → { state, progress }
 *   GET  /api/video/:id/file   → video/mp4          the finished file
 *
 * One export at a time, because a render saturates the machine — a queue is the
 * difference between "slow" and "everything stalls".
 *
 * Rendering needs `playwright-core` + `@sparticuz/chromium` (they pull a 70 MB
 * Chromium, so they are audit-setup only, see .tools/reel-audit/README.md).
 * Without them the endpoint reports `unavailable` instead of failing opaquely.
 */
import { spawn } from "node:child_process";
import { mkdir, readFile, rm, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

export type JobState = "queued" | "rendering" | "ready" | "error" | "unavailable";

export type VideoJob = {
  id: string;
  state: JobState;
  /** 0…1 across the whole job, so the UI can show one bar */
  progress: number;
  frame: number;
  frames: number;
  height: number;
  fps: number;
  file?: string;
  bytes?: number;
  error?: string;
  startedAt: number;
  finishedAt?: number;
};

const jobs = new Map<string, VideoJob>();
let queue: Promise<unknown> = Promise.resolve();

const OUT_DIR = path.resolve(process.cwd(), ".exports");
const HARNESS = path.resolve(process.cwd(), ".tools/export-mp4.mjs");

export const MAX_AGE_MS = 30 * 60 * 1000; // keep finished files for half an hour

export function getJob(id: string) {
  return jobs.get(id);
}

export function videoDepsAvailable() {
  return existsSync(HARNESS) && existsSync(path.resolve(process.cwd(), "node_modules/@sparticuz/chromium")) && existsSync(path.resolve(process.cwd(), "node_modules/playwright-core"));
}

export function createJob(opts: { height?: number; fps?: number; origin: string }): VideoJob {
  const id = randomBytes(6).toString("hex");
  const job: VideoJob = {
    id,
    state: "queued",
    progress: 0,
    frame: 0,
    frames: 0,
    height: clamp(opts.height ?? 960, 480, 1920),
    fps: clamp(opts.fps ?? 30, 24, 60),
    startedAt: Date.now(),
  };
  jobs.set(id, job);
  sweep();
  queue = queue.then(() => runJob(job, opts.origin)).catch(() => {});
  return job;
}

function clamp(n: number, lo: number, hi: number) {
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo;
}

async function runJob(job: VideoJob, origin: string) {
  if (!videoDepsAvailable()) {
    job.state = "unavailable";
    job.error = "The video renderer is not installed on this machine.";
    return;
  }
  await mkdir(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, `kratos-wrapped-${job.id}.mp4`);
  job.state = "rendering";

  const args = [
    HARNESS,
    "--url",
    `${origin}/?export`,
    "--height",
    String(job.height),
    "--fps",
    String(job.fps),
    "--out",
    file,
  ];

  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, args, {
        cwd: process.cwd(),
        env: { ...process.env },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let tail = "";
      const onLine = (line: string) => {
        const m = /^\[progress\] (\d+)\/(\d+) (\w+)/.exec(line);
        if (!m) {
          if (line.trim()) tail = `${tail}\n${line}`.slice(-2000);
          return;
        }
        const [, f, total, phase] = m;
        const frame = Number(f);
        const frames = Number(total) || job.frames;
        job.frame = frame;
        if (frames) job.frames = frames;
        /* video is ~95% of the wall clock; audio and muxing are quick but must
           not jump the bar to 100% before the file exists */
        const videoSpan = 0.95;
        job.progress =
          phase === "video" && frames
            ? (frame / frames) * videoSpan
            : phase === "audio"
              ? videoSpan + 0.02
              : phase === "finishing"
                ? videoSpan + 0.03
                : 0.01;
        if (total === "0") job.progress = 0.01;
      };
      const pipe = (stream: NodeJS.ReadableStream) => {
        let buf = "";
        stream.setEncoding("utf8");
        stream.on("data", (d: string) => {
          buf += d;
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          lines.forEach(onLine);
        });
      };
      pipe(child.stdout as NodeJS.ReadableStream);
      pipe(child.stderr as NodeJS.ReadableStream);
      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) resolve();
        else reject(new Error(tail.trim() || `Renderer exited with code ${code}`));
      });
    });

    const info = await stat(file);
    job.file = file;
    job.bytes = info.size;
    job.progress = 1;
    job.state = "ready";
    job.finishedAt = Date.now();
  } catch (err) {
    job.state = "error";
    job.error = err instanceof Error ? err.message.split("\n").slice(-4).join(" ") : String(err);
    await rm(file, { force: true }).catch(() => {});
  }
}

/** Finished files are large; drop them, and their records, after a while. */
function sweep() {
  const now = Date.now();
  for (const [id, job] of jobs) {
    const done = job.state === "ready" || job.state === "error" || job.state === "unavailable";
    if (done && now - (job.finishedAt ?? job.startedAt) > MAX_AGE_MS) {
      if (job.file) void rm(job.file, { force: true }).catch(() => {});
      jobs.delete(id);
    }
  }
}

export async function readJobFile(job: VideoJob) {
  if (job.state !== "ready" || !job.file) return null;
  return readFile(job.file);
}

/** Public shape: the client never needs file paths. */
export function publicJob(job: VideoJob) {
  return {
    id: job.id,
    state: job.state,
    progress: Math.round(job.progress * 1000) / 1000,
    frame: job.frame,
    frames: job.frames,
    height: job.height,
    fps: job.fps,
    bytes: job.bytes,
    error: job.error,
    seconds: Math.round(((job.finishedAt ?? Date.now()) - job.startedAt) / 1000),
  };
}
