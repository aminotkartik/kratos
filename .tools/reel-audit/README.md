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

## Related tools

`../export-mp4.mjs` records the reel to an MP4 on a fixed timeline (no dropped
frames, soundtrack included), and `../verify-mp4.mjs` checks a finished file for
frame spacing, frozen frames and audio. See `../export-mp4-README.md`.
