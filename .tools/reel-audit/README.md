# Reel overflow audit

Headless Chrome checks that no text in any of the 12 chapters escapes the 9:16
stage, in normal and fullscreen mode. This is how the out-of-bounds bugs were
found — run it after touching scene layout.

Setup (once). These are audit-only tools and are deliberately not listed in
package.json, so the app's install stays lean:

    npm i -D --no-save playwright-core @sparticuz/chromium

The AL2023 shared libs ship inside @sparticuz/chromium but are not on the loader
path by default:

    node -e "const z=require('zlib'),f=require('fs');f.writeFileSync('/tmp/al2023.tar',z.brotliDecompressSync(f.readFileSync('node_modules/@sparticuz/chromium/bin/al2023.tar.br')))"
    mkdir -p /tmp/libnss && tar xf /tmp/al2023.tar -C /tmp/libnss

Run against a dev server on :5199:

    npm run dev -- --host 0.0.0.0 --port 5199 &
    node .tools/reel-audit/audit3.mjs 390 844 phone     # chapters, phone
    node .tools/reel-audit/audit3.mjs 1920 1080 desk    # chapters, desktop
    node .tools/reel-audit/cin2.mjs                     # all sizes, both modes

`audit3.mjs` prints one line per overflowing element; `cin2.mjs` also asserts
fullscreen leaves the 9:16 ratio and the composition untouched.

## Paused-frame captures

`audit3.mjs` only measures boxes; `frames.mjs` takes an actual screenshot at a
given moment inside a chapter, with animations frozen at that instant, so you can
see what a viewer sees (this is how the unreadable phrase counter and the masked
01:47 photos were caught).

    CH=6 AT=4400 node .tools/reel-audit/frames.mjs 720 1280 hour
    # -> shots/hour-c07-t4400.png   (CH is 0-based, AT is ms into the chapter)

Pass several timestamps and/or chapters as a CSV (`CH=1,3 AT=1800,4400`) and two
switches are handy: `CHROME=1` keeps the reel's own header/footer chrome instead
of hiding it, and `dump.mjs` prints the computed boxes/colours for one chapter
when a screenshot alone doesn't explain a problem.

Captures at 720x1280 with more than one timestamp take ~15s each, so give the
run a `timeout` of 300s or more rather than the usual 60.

## Related tools

`../export-mp4.mjs` records the reel to an MP4 on a fixed timeline (no dropped
frames, soundtrack included), and `../verify-mp4.mjs` checks a finished file for
frame spacing, frozen frames and audio. See `../export-mp4-README.md`.
