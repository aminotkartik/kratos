/**
 * In-page MP4 recorder.
 *
 * The reel is full of time-driven motion — a master clock, WAAPI, CSS
 * transitions, a canvas field — so the only way to record it without stutter is
 * to stop asking the browser for "now" and drive an exact timeline instead:
 *
 *  1. `performance.now()` and `requestAnimationFrame` are replaced by a virtual
 *     clock (installed by the harness before the app boots), and every
 *     animation is held paused at a time derived from that clock.
 *  2. For each output frame we advance the clock by exactly 1/fps, let React
 *     and the rAF consumers run, park the animations, and wait for the
 *     compositor to present.
 *  3. The harness captures the compositor's own pixels (CDP screencast) and
 *     hands each JPEG back to us.
 *  4. We decode it into a canvas, encode H.264 with WebCodecs, and mux an MP4
 *     with the soundtrack rendered offline from the same cue schedule.
 *
 * Frames therefore land at exact multiples of 1/fps with no dependence on how
 * fast the machine happens to be — a slow render costs wall-clock time, never
 * smoothness or sync.
 */
import { chapters, totalMs } from "../data/kratosWrapped";
import { renderSoundtrack } from "./audio";

export type ExportPhase = "idle" | "preparing" | "video" | "audio" | "finishing" | "done" | "error";

export type ExportProgress = {
  phase: ExportPhase;
  /** 0…1 within the phase */
  progress: number;
  frame: number;
  frames: number;
};

export type ExportOptions = {
  fps?: number;
  /** output height in pixels; the width is always 9/16 of it */
  height?: number;
  onProgress?: (p: ExportProgress) => void;
  signal?: AbortSignal;
  /** stop after this many frames — harness smoke tests only */
  maxFrames?: number;
};

export type ExportResult = { blob: Blob; frames: number; fps: number; ms: number; audioCodec: string };

/** 1080×1920 is the ideal master, but a 2-vCPU box rasterises this page at a
 *  few frames a second no matter what, so 720×1280 is the default: the largest
 *  size that still looks like a phone video once encoded. */
export const DEFAULT_EXPORT_HEIGHT = 1280;

type VClock = {
  t: number;
  real: () => number;
  flush: () => void;
  sync: () => void;
  anims: Map<Animation, { base: number; at: number }>;
};

declare global {
  interface Window {
    __vclock?: VClock;
    __screencastFrame?: (b64: string) => void;
    /** the harness calls this once per captured frame, to count them */
    __screencastTick?: () => void;
    __export?: {
      start: (opts?: ExportOptions) => Promise<Blob>;
      progress: (cb: (p: ExportProgress) => void) => () => void;
      totalMs: number;
    };
  }
}

export function getVClock(): VClock {
  const c = window.__vclock;
  if (!c) throw new Error("The virtual clock is not installed — run the export harness.");
  return c;
}

export async function recordReel(opts: ExportOptions = {}): Promise<ExportResult> {
  const fps = opts.fps ?? 30;
  const height = opts.height ?? DEFAULT_EXPORT_HEIGHT;
  const width = Math.round((height * 9) / 16);
  const onProgress = opts.onProgress ?? (() => {});
  const vclock = getVClock();
  const startedAt = vclock.real();

  const mod = await import("mediabunny");
  const output = new mod.Output({
    format: new mod.Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new mod.BufferTarget(),
  });

  /* The capture is the compositor's whole viewport, so the stage has to be
     cropped out of it. On a phone that crop is the full frame; on a letterboxed
     window it is the exact 9:16 box, which is what the video should contain. */
  const crop = stageCrop();
  const vw = crop.vw, vh = crop.vh;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Could not create the recording canvas.");

  const source = new mod.CanvasSource(canvas, {
    codec: "avc",
    quality: new mod.Quality("very-high"),
    keyFrameInterval: 2,
  });
  output.addVideoTrack(source, { frameRate: fps });

  /* The soundtrack is rendered offline from the same cue schedule playback
     uses. It must exist before the output starts — tracks cannot be added
     later — and rendering it first means a failing audio path fails in seconds
     instead of after the whole reel has been encoded. */
  const soundtrack = await renderSoundtrack(48000);
  /* AAC is the codec every player understands, but some Chromium builds ship
     without an AAC encoder. Opus is the fallback: still in the MP4, still
     lossless to the mux, and the harness transcodes it to AAC afterwards when
     ffmpeg is around. */
  const audioCodec = (await mod.getFirstEncodableAudioCodec(["aac", "opus"], {
    numberOfChannels: 2,
    sampleRate: 48000,
  })) as "aac" | "opus" | null;
  if (!audioCodec) throw new Error("This browser has no audio encoder for the soundtrack.");
  const audioSource = new mod.AudioBufferSource({ codec: audioCodec, quality: new mod.Quality("high") }, { startTimestamp: 0 });
  output.addAudioTrack(audioSource);

  /* `maxFrames` exists for harness smoke tests: it records only the start of
     the reel, so a broken pipeline fails in seconds rather than minutes. */
  let missed = 0;
  let image: ImageBitmap | null = null;
  const total = Math.min(
    Math.round((totalMs / 1000) * fps),
    opts.maxFrames ?? Number.POSITIVE_INFINITY,
  );
  let frames = 0;

  try {
    onProgress({ phase: "preparing", progress: 0, frame: 0, frames: total });
    await output.start();
    // let the first chapter mount and paint before the clock starts moving
    await settle();
    await settle();
    /* prime the capture pipeline: the first screencast frame is slower than the
       rest, and starting the clock before it exists would cost the first frame */
    const first = await nextFrame();
    if (first) image = await decode(first);

    onProgress({ phase: "video", progress: 0, frame: 0, frames: total });
    for (let i = 0; i < total; i++) {
      if (opts.signal?.aborted) throw new DOMException("Export cancelled", "AbortError");

      /* one virtual frame */
      vclock.t += 1000 / fps;
      vclock.flush(); // React + every rAF consumer
      await settle(); // commit
      vclock.sync(); // park the animations at the same instant
      await settle(); // let the compositor present it
      /* drop anything the screencast had in flight before this step: that
         picture belongs to the previous instant and would silently hold the
         previous frame in the video */
      discardPending();

      const tCap = vclock.real();
      const jpeg = await nextFrame(); // the compositor's pixels for this instant
      const tCapDone = vclock.real();
      /* A capture that does not arrive in time is better served by repeating
         the last picture than by failing an hour-long render: that is one frame
         of hold, not a shift in the timeline. */
      if (jpeg) {
        image?.close();
        image = await decode(jpeg);
      } else {
        missed++;
      }
      const bitmap = image;
      if (!bitmap) throw new Error("No frames are arriving from the compositor.");
      const kx = bitmap.width / vw, ky = bitmap.height / vh;
      ctx.drawImage(bitmap, crop.x * kx, crop.y * ky, crop.w * kx, crop.h * ky, 0, 0, width, height);
      await source.add(i / fps, 1 / fps);

      frames++;
      if (i === 0 || i % 5 === 0) {
        const now = vclock.real();
        console.log(`[export] frame ${i} total=${Math.round(now - startedAt)}ms capture=${Math.round(tCapDone - tCap)}ms encode=${Math.round(now - tCapDone)}ms`);
      }
      onProgress({ phase: "video", progress: (i + 1) / total, frame: i + 1, frames: total });
    }

    onProgress({ phase: "audio", progress: 0.2, frame: frames, frames: total });
    await audioSource.add(soundtrack);

    onProgress({ phase: "finishing", progress: 0.5, frame: frames, frames: total });
    await output.finalize();
    const buffer = (output.target as InstanceType<typeof mod.BufferTarget>).buffer;
    if (!buffer) throw new Error("The encoder produced no data.");

    onProgress({ phase: "done", progress: 1, frame: frames, frames: total });
    return {
      blob: new Blob([buffer], { type: "video/mp4" }),
      frames,
      fps,
      ms: vclock.real() - startedAt,
      audioCodec,
    };
  } finally {
    await output.cancel().catch(() => {});
  }
}

/* ── helpers ──────────────────────────────────────────────────────────────── */

/** The 9:16 stage's box in CSS pixels, plus the viewport the capture covers. */
function stageCrop() {
  const el = document.querySelector<HTMLElement>(".rl-stage");
  if (!el) throw new Error("The reel stage is not on screen.");
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height, vw: window.innerWidth, vh: window.innerHeight };
}

/** two macrotasks: one lets React commit, the next lets the compositor paint */
function settle() {
  return new Promise<void>((r) => setTimeout(r, 0));
}

/** Resolve with the next captured frame. The harness pushes frames in as they
 *  arrive, so this is a queue rather than a request. */
/** Throw away a frame that arrived before the current virtual step. */
function discardPending() {
  const slot = pendingSlot();
  slot.frame = null;
}

/** Where the harness parks the latest captured frame. */
function pendingSlot(): { frame: Uint8Array | null } {
  const w = window as unknown as { __pendingFrame?: { frame: Uint8Array | null } };
  if (!w.__pendingFrame) w.__pendingFrame = { frame: null };
  return w.__pendingFrame;
}

function nextFrame(timeout = 6000): Promise<Uint8Array | null> {
  const early = pendingSlot().frame;
  if (early) {
    pendingSlot().frame = null;
    return Promise.resolve(early);
  }
  return new Promise((resolve) => {
    const t = window.setTimeout(() => {
      window.__screencastFrame = prev;
      resolve(null);
    }, timeout);
    const prev = window.__screencastFrame;
    window.__screencastFrame = (b64) => {
      window.clearTimeout(t);
      window.__screencastFrame = prev;
      const raw = atob(b64);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      resolve(bytes);
    };
  });
}

async function decode(bytes: Uint8Array): Promise<ImageBitmap> {
  return createImageBitmap(new Blob([bytes as unknown as BlobPart], { type: "image/jpeg" }));
}

/** Chapter labels for the progress readout, so the UI can say where it is. */
export function chapterAt(ms: number) {
  let acc = 0;
  for (const c of chapters) {
    acc += c.ms;
    if (ms < acc) return c;
  }
  return chapters[chapters.length - 1];
}
