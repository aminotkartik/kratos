# MP4 export

The reel can be downloaded as a video, with its soundtrack, from the **MP4**
button in the reel's footer (next to *Share this story*). This folder holds the
renderer that makes that file.

## Why the export runs on a server

The reel is not a video — it is a page whose motion comes from a master clock,
CSS animations and a canvas colour field. Two ways to turn that into an MP4:

- **capture the page in real time** (`MediaRecorder`, `getDisplayMedia`, or a
  screen recorder). Every stall of the machine becomes a dropped or repeated
  frame, and the audio has to be captured live too, so it drifts.
- **render it on a fixed timeline** — what this does. The page is laid out at
  the video's exact size, `performance.now()` and `requestAnimationFrame` are
  replaced by a virtual clock, every CSS/WAAPI animation is held paused at
  `currentTime = virtualTime`, and the clock is stepped by exactly 1/30s per
  frame. The compositor's own pixels are pulled out over CDP, encoded with
  WebCodecs, and the soundtrack is rendered *offline* from the same cue
  schedule playback uses.

A slow render then costs wall-clock time, never smoothness: every frame is
exactly one frame-time from the last, and the audio is generated against the
same timeline, so the two cannot drift.

## Using it

In the app: tap **MP4** in the footer. The button shows render progress and
turns into *Save MP4* when the file is ready. The render runs on the server in
the background (one job at a time — a render saturates the machine), which is
why you can keep browsing the reel while it works.

From a terminal:

```bash
npm run dev -- --host 0.0.0.0 --port 5199 &
node .tools/export-mp4.mjs                        # 540×960, 30 fps
node .tools/export-mp4.mjs --height 1280          # 720×1280 (slower, sharper)
node .tools/export-mp4.mjs --height 1920          # 1080×1920, needs a fast box
node .tools/export-mp4.mjs --frames 90            # smoke test, first 3 seconds
node .tools/export-mp4.mjs --out /tmp/reel.mp4
```

The page being recorded is the real app at `/?export`, and the harness walks it
into cinema mode first, so the video is the film without the player chrome.

## Verifying a render

```bash
node .tools/verify-mp4.mjs .exports/kratos-wrapped.mp4
```

It reports frame size and rate, whether every frame is exactly 1/fps after the
last, how many consecutive frames are identical (with the timestamps, so a hold
during a transition can be told apart from a still beat), and whether the audio
track exists and is not silent.

## Performance

Rasterising this page is the cost, not encoding (encode is ~2–5 ms/frame at
480p, ~15 ms at 720p). On a 2-vCPU box:

| output      | per frame | 45s reel |
| ----------- | --------- | -------- |
| 270×480     | ~0.35 s   | ~8 min   |
| 540×960     | ~1.0 s    | ~22 min  |
| 720×1280    | ~1.4 s    | ~31 min  |

The default via the API is 540×960. A machine with real GPU rasterisation will
be far faster — the page's own animation runs at 60 fps in a normal browser;
this is the headless software-rasteriser floor.

## Requirements

`playwright-core` + `@sparticuz/chromium` (the same audit-only dependencies the
reel checks use — deliberately not in `package.json`, so the app install stays
lean):

```bash
npm i -D --no-save playwright-core @sparticuz/chromium
```

On an AL2023-style image the shared libraries ship inside `@sparticuz/chromium`
but are not on the loader path:

```bash
node -e "const z=require('zlib'),f=require('fs');f.writeFileSync('/tmp/al2023.tar',z.brotliDecompressSync(f.readFileSync('node_modules/@sparticuz/chromium/bin/al2023.tar.br')))"
mkdir -p /tmp/libnss && tar xf /tmp/al2023.tar -C /tmp/libnss
```

`ffmpeg` is optional: when it is on the path the renderer transcodes the audio
to AAC (Chromium has no AAC encoder, only Opus) and prints a verification
summary. Without it the file still plays — its audio track is Opus in MP4,
which Chrome, Firefox and VLC accept but iOS does not.

## API

| endpoint                | what it does                                  |
| ----------------------- | --------------------------------------------- |
| `POST /api/video`       | queues a render, returns `{ id, state }`       |
| `GET /api/video/:id`    | `{ state, progress, frame, frames, seconds }`  |
| `GET /api/video/:id/file` | the MP4, `attachment`                       |

`state` is one of `queued`, `rendering`, `ready`, `error`, `unavailable`.
Finished files are kept for 30 minutes, then deleted.
