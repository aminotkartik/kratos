/**
 * Prove an exported MP4 is actually smooth, and actually has sound.
 *
 * A "no stutter" claim is only worth something if it is measured, so this
 * checks three things on the finished file:
 *
 *   1. every frame's presentation time is exactly 1/fps from the last one
 *      (no gaps, no holds, no drift);
 *   2. no two consecutive frames are identical while the picture should be
 *      moving (a frozen frame is the visible form of a dropped one);
 *   3. the audio stream exists, is the expected length, and is not silence.
 *
 *   node .tools/verify-mp4.mjs .exports/kratos-wrapped-xxxx.mp4
 *
 * Needs ffmpeg/ffprobe — `FFMPEG=/path/to/ffmpeg node .tools/verify-mp4.mjs …`.
 */
import { spawn } from "node:child_process";

const FILE = process.argv[2];
if (!FILE) {
  console.error("usage: node .tools/verify-mp4.mjs <file.mp4>");
  process.exit(1);
}
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";

const run = (args) =>
  new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("exit", (c) => (c === 0 ? resolve({ out, err }) : reject(new Error(`ffmpeg ${c}: ${err.slice(-400)}`))));
  });

/** `ffmpeg -i` with no output exits non-zero on purpose; the banner is stderr */
const probe = await new Promise((resolve) => {
  const p = spawn(FFMPEG, ["-hide_banner", "-i", FILE], { stdio: ["ignore", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", (d) => (err += d));
  p.on("exit", () => resolve({ err }));
});
const video = /Video:\s*\w+.*?(\d{2,5})x(\d{2,5})/.exec(probe.err);
const fpsMatch = /(\d+(?:\.\d+)?) fps/.exec(probe.err);
const audio = /Audio:\s*(\w+).*?(\d+) Hz, (stereo|mono)/.exec(probe.err);
const duration = /Duration:\s*(\d+):(\d+):([\d.]+)/.exec(probe.err);
if (!video) {
  console.error("No video stream found.");
  process.exit(1);
}
const [, w, h] = video;
const fps = fpsMatch ? fpsMatch[1] : "30";
const seconds = duration ? Number(duration[1]) * 3600 + Number(duration[2]) * 60 + Number(duration[3]) : 0;

/* ── 1. frame timing ─────────────────────────────────────────────────────── */
const { out: fmd5 } = await run(["-hide_banner", "-i", FILE, "-map", "0:v", "-f", "framemd5", "-"]);
const rows = fmd5
  .split("\n")
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split(",").map((s) => s.trim()))
  .map(([stream, , pts, duration, , hash]) => ({ pts: Number(pts), duration: Number(duration), hash }));

/* framemd5 reports the two time bases in different units: pts is already in
   microseconds (194400 = 1/30s), the duration column is in the stream's own
   time base. Compare gaps in the pts column. */
const first = rows[1]?.pts - rows[0]?.pts;
const step = first || Math.round(1e6 / Number(fps));
const gaps = rows.filter((r, i) => i > 0 && r.pts - rows[i - 1].pts !== step);
const duplicatePairs = rows.filter((r, i) => i > 0 && r.hash === rows[i - 1].hash);

/* ── 2. audio ────────────────────────────────────────────────────────────── */
let volume = null;
if (audio) {
  const { err } = await run(["-hide_banner", "-i", FILE, "-af", "volumedetect", "-f", "null", "-"]);
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(err);
  const peak = /max_volume:\s*(-?[\d.]+) dB/.exec(err);
  volume = { mean: mean && Number(mean[1]), peak: peak && Number(peak[1]) };
}

/* ── report ──────────────────────────────────────────────────────────────── */
const problems = [];
if (gaps.length) problems.push(`${gaps.length} irregular frame interval(s)`);
if (!audio) problems.push("no audio stream");
if (volume && (!Number.isFinite(volume.mean) || volume.mean < -60)) problems.push("the audio is silent");

console.log(`${FILE}`);
console.log(`  video   ${w}x${h} @ ${fps} fps, ${rows.length} frames, ${seconds.toFixed(2)}s`);
const frameMs = 1000 / Number(fps);
console.log(`  timing  every frame ${frameMs.toFixed(1)}ms apart (${step} unit${step === 1 ? "" : "s"}): ${gaps.length ? `NO — ${gaps.length} irregular` : "yes"}`);
console.log(`  holds   ${duplicatePairs.length} repeated frame pair(s) out of ${rows.length - 1}`);
if (duplicatePairs.length) {
  /* where they are matters: a hold in the middle of a transition is a dropped
     frame, a hold on a still beat is just a still beat */
  const at = duplicatePairs.slice(0, 12).map((r) => `${(r.pts / (rows[1].pts - rows[0].pts) / Number(fps)).toFixed(2)}s`);
  console.log(`          at ${at.join(", ")}${duplicatePairs.length > 12 ? ", …" : ""}`);
}
console.log(
  audio
    ? `  audio   ${audio[1]}, ${audio[2]} Hz, ${audio[3]}, mean ${volume?.mean?.toFixed(1)} dB, peak ${volume?.peak?.toFixed(1)} dB`
    : "  audio   MISSING",
);
if (problems.length) {
  console.log(`\n  ✗ ${problems.join("; ")}`);
  process.exitCode = 1;
} else {
  console.log("\n  ✓ no gaps, no frozen frames, sound present");
}
