/**
 * The export harness.
 *
 * The reel can only be turned into a video by the compositor that draws it, so
 * the recording runs in a real Chromium: this script opens the app, installs a
 * virtual clock, captures the compositor's frames over CDP, and feeds them to
 * the in-page encoder. The result is a 30 fps MP4 with the reel's own
 * soundtrack, with every frame exactly one frame-time from the last — no
 * dropped frames, no duplicated frames, no audio drift.
 *
 *   node .tools/export-mp4.mjs                  # → ./.exports/kratos-wrapped.mp4
 *   node .tools/export-mp4.mjs --height 1280    # 720×1280
 *   node .tools/export-mp4.mjs --height 1920    # 1080×1920, for a fast machine
 *   node .tools/export-mp4.mjs --fps 60         # 60 fps
 *   node .tools/export-mp4.mjs --frames 90      # smoke test: the first 3 seconds
 *   node .tools/export-mp4.mjs --out /tmp/x.mp4
 *
 * Needs a dev/preview server on :5199 and the audit dependencies:
 *
 *   npm i -D --no-save playwright-core @sparticuz/chromium
 *
 * Verify the result (frame spacing, frozen frames, audio):
 *
 *   node .tools/verify-mp4.mjs .exports/kratos-wrapped.mp4
 */
import { chromium } from "playwright-core";
import chromiumPkg from "@sparticuz/chromium";
import { spawn } from "node:child_process";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};

const FPS = Number(arg("fps", 30));
const HEIGHT = Number(arg("height", 960));
/** CSS viewport size the page is laid out at. 430×932 is the reference phone. */
const CSS_W = Number(arg("cssw", Math.round((Number(arg("height", 1280)) * 9) / 16)));
const CSS_H = Number(arg("cssh", Number(arg("height", 1280))));
/** device pixels per CSS pixel in the capture. 2 gives a 860px-wide frame, so
 *  the 720-wide video is a downscale rather than an upscale. */
const DSF = Number(arg("dsf", 1));
const URL_ = arg("url", "http://127.0.0.1:5199/");
const OUT = path.resolve(arg("out", path.join(".exports", "kratos-wrapped.mp4")));
/** smoke test: record only the first N frames */
const MAX_FRAMES = Number(arg("frames", 0)) || undefined;

const FFMPEG = arg("ffmpeg", process.env.FFMPEG ?? "ffmpeg");

const W = Math.round((HEIGHT * 9) / 16);
/* The capture cannot exceed the CSS viewport, so the page is laid out at the
   recording size: whatever the video is, that is the viewport it was drawn in. */
process.env.EXPORT_CSS = `${W}x${HEIGHT}`;

/** ffmpeg is only used to verify the mux; the MP4 itself is muxed in-browser.
 *  If it is missing we skip the check rather than fail the export. */
async function haveFfmpeg() {
  if (existsSync(FFMPEG)) return true;
  return new Promise((res) => {
    const p = spawn("ffmpeg", ["-version"], { stdio: "ignore" });
    p.on("error", () => res(false));
    p.on("exit", (c) => res(c === 0));
  });
}

async function main() {
  const exe = await chromiumPkg.executablePath();
  const browser = await chromium.launch({
    executablePath: exe,
    args: [
      ...chromiumPkg.args.filter((a) => !a.startsWith("--headless")),
      ...(process.env.NEW_HEADLESS ? ["--headless=new"] : []),
      "--no-sandbox",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      // let the page itself talk DevTools: the capture must not cross the wire per frame
      "--remote-allow-origins=*",
      /* the screencast captures the window surface, not the emulated viewport,
         so the window has to be exactly the video's size and pixel ratio */
      `--window-size=${W},${HEIGHT}`,
      "--force-device-scale-factor=1",
    ],
    env: { ...process.env, LD_LIBRARY_PATH: "/tmp/libnss/lib" },
  });

  const context = await browser.newContext({
    viewport: { width: CSS_W, height: CSS_H },
    deviceScaleFactor: DSF,
    permissions: [],
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log("[page error]", e.message));
  page.on("console", (m) => { const t = m.text(); if (t.startsWith("[export]") || t.startsWith("[progress]")) console.log(t); });

  await page.addInitScript(`
    // virtual clock, installed before the app boots
    (() => {
      const state = { t: 0, q: [], id: 0, real: performance.now.bind(performance) };
      window.__vclock = state;
      window.requestAnimationFrame = (cb) => { state.q.push({ id: ++state.id, cb }); return state.id; };
      window.cancelAnimationFrame = (i) => { const k = state.q.findIndex((x) => x.id === i); if (k >= 0) state.q.splice(k, 1); };
      performance.now = () => state.t;
      Date.now = () => state.t;
      state.ready = false;
      state.flush = () => {
        let guard = 0;
        while (state.q.length && guard++ < 40) {
          const batch = state.q.splice(0, state.q.length);
          for (const x of batch) { try { x.cb(state.t); } catch (e) { console.error(e); } }
        }
      };
      state.anims = new Map();
      state.sync = () => {
        for (const a of document.getAnimations()) {
          let s = state.anims.get(a);
          if (!s) { s = { base: a.currentTime ?? 0, at: state.t }; state.anims.set(a, s); }
          try { a.pause(); a.currentTime = s.base + (state.t - s.at); } catch {}
        }
      };
    })();
  `);

  console.log(`[export] opening ${URL_} at ${CSS_W}x${CSS_H}, recording ${W}x${HEIGHT} @ ${FPS}fps`);
  if (process.env.EXPORT_JSON) console.log(`[progress] 0/0 preparing`);
  await page.goto(URL_, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!window.__vclock, null, { timeout: 20000 });

  /* ── the compositor channel ─────────────────────────────────────────────────
     Frames come from CDP's screencast. The session lives here, but the frames
     have to land in the page, which is where they are encoded, so each one is
     pushed in and acknowledged. */
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  cdp.on("Page.screencastFrame", (f) => {
    void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    void page
      .evaluate((d) => {
        const slot = (window.__pendingFrame ??= { frame: null });
        slot.frame = d;
        window.__screencastFrame?.(d);
      }, f.data)
      .catch(() => {});
  });

  await page.evaluate(() => window.__vclock && (window.__vclock.ready = true));
  if (process.env.KILLCSS) await page.addStyleTag({ content: process.env.KILLCSS });

  /* Cinema mode, through the app's own control: React then stops rendering the
     header/footer, so the recording is the film and not the player around it.
     Fullscreen is refused in headless and that is fine — the CSS stage already
     fills the viewport. */
  await page.evaluate(() => {
    document.querySelector(".rl-cinema")?.click();
    window.__vclock.sync();
  });
  /* React owns the root's className, so the export-only hiding is a stylesheet:
     the Esc affordance exists to bring the controls back, and there are no
     controls in a recording. */
  await page.addStyleTag({ content: ".rl-exit,.rl-toast{display:none!important}" });
  await page.waitForTimeout(400);

  const params = new URLSearchParams({
    format: "jpeg",
    quality: "90",
    maxWidth: String(Math.round(CSS_W * DSF)),
    maxHeight: String(Math.round(CSS_H * DSF)),
    everyNthFrame: "1",
  });
  console.log(`[export] capture frame will be ${CSS_W * DSF}x${CSS_H * DSF} (viewport ${CSS_W}x${CSS_H} @ ${DSF}x)`);
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: Math.round(CSS_W * DSF), maxHeight: Math.round(CSS_H * DSF), everyNthFrame: 1 });

  const result = await page.evaluate(
    async ({ fps, height, maxFrames }) => {
      const mod = await import("/src/lib/mp4.ts");
      const res = await mod.recordReel({
        fps,
        height,
        maxFrames,
        onProgress: (p) => {
          window.__exportProgress = p;
          // surfaced to the job runner: one line per frame is too noisy
          if (p.frame % 5 === 0 || p.phase !== "video") console.log(`[progress] ${p.frame}/${p.frames || "?"} ${p.phase}`);
        },
      });
      const b64 = await new Promise((resolve) => {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result).split(",")[1]);
        fr.readAsDataURL(res.blob);
      });
      return { size: res.blob.size, frames: res.frames, audio: res.audioCodec, b64 };
    },
    { fps: FPS, height: HEIGHT, maxFrames: MAX_FRAMES },
  );

  const { b64, frames, size } = result;
  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, Buffer.from(b64, "base64"));
  console.log(`[export] wrote ${OUT} — ${frames} frames, ${(size / 1e6).toFixed(1)} MB`);

  const ok = await haveFfmpeg();
  if (ok && result.audio === "opus") {
    /* Opus in MP4 is legal but not something a phone or a messaging app will
       play. The browser had no AAC encoder, so the deliverable gets its audio
       transcoded here — a stream copy of the video, so nothing is re-encoded. */
    const fixed = OUT.replace(/\.mp4$/, "") + ".aac.mp4";
    await new Promise((resolve, reject) => {
      const p = spawn(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", "-i", OUT, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", fixed]);
      p.on("exit", (c) => (c === 0 ? resolve() : reject(new Error(`ffmpeg exited ${c}`))));
      p.on("error", reject);
    });
    await rename(fixed, OUT);
    console.log("[export] audio transcoded opus → aac (video stream copied)");
  }
  if (ok) {
    const probe = spawn(FFMPEG, ["-hide_banner", "-i", OUT], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    probe.stderr.on("data", (d) => (err += d));
    await new Promise((r) => probe.on("exit", r));
    const line = err.split("\n").find((l) => l.includes("Duration"))?.trim();
    const vid = err.split("\n").find((l) => l.includes("Video:"))?.trim();
    const aud = err.split("\n").find((l) => l.includes("Audio:"))?.trim();
    console.log("[verify]", line, "\n         ", vid, "\n         ", aud);
  }
  await browser.close();
}

await main();
