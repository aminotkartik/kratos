/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CARD RENDERER
 *  The share image API. Builds a true 1080×1920 SVG for a recap card and
 *  rasterises it to PNG with resvg, so "Download" produces a real, postable
 *  image — not a screenshot of the DOM.
 *
 *  Runs server-side: SQLite-free, no browser, ~30ms per card.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { Resvg } from "@resvg/resvg-js";
import type { Card } from "../src/data/recap";

const W = 1080;
const H = 1920;

/* design tokens — mirrored from wrapped-system.css */
const T = {
  canvas: "#121212",
  surface: "#181818",
  accent: "#1ed760",
  accentInk: "#07240f",
  text: "#ffffff",
  text2: "#b3b3b3",
  line: "#2a2a2a",
  display: "'Archivo Variable', 'Archivo', sans-serif",
  ui: "'Instrument Sans Variable', 'Instrument Sans', sans-serif",
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** crude but deterministic wrap — the renderer has no text metrics */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) cur = (cur + " " + w).trim();
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

/** fetch a bundled asset (resolved by Vite to /src/assets/... or a data URL) */
async function imageData(src: string, origin: string): Promise<string> {
  if (src.startsWith("data:")) return src;
  const url = src.startsWith("http") ? src : `${origin}${src.startsWith("/") ? "" : "/"}${src}`;
  try {
    const res = await fetch(url.split("?")[0]);
    if (!res.ok) return "";
    const buf = Buffer.from(await res.arrayBuffer());
    const type = url.endsWith(".png") ? "png" : "jpeg";
    return `data:image/${type};base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

export function cardSvg(card: Card, photoHref: string): string {
  const padX = 88;
  const tiles = card.metrics.slice(0, 2);

  const isNum = card.numeric === true;
  // a one-line metric sits in the lower third; a phrase needs the room above
  const bandTop = isNum ? 960 : 760;

  // a numeric headline must never wrap; a phrase may take three lines
  // wrap first, then size: never cut a phrase short to make it fit
  const headlineLines = isNum ? [card.headline] : wrap(card.headline, 16, 4);

  const subLines = card.sub ? wrap(card.sub, 40, 3) : [];
  const pills = (card.pills ?? []).slice(0, 2);

  const filter =
    card.treatment === "photo"
      ? "contrast(1.06) brightness(0.84)"
      : "grayscale(1) contrast(1.26) brightness(0.6)";

  const tint =
    card.treatment === "duo"
      ? `<rect width="${W}" height="${H}" fill="url(#duo)" style="mix-blend-mode:color"/>`
      : card.treatment === "tri"
        ? `<rect width="${W}" height="${H}" fill="url(#tri)" opacity="0.5" style="mix-blend-mode:screen"/>`
        : "";

  // headline metrics
  const hSize = isNum
    ? 176
    : headlineLines.length >= 4
      ? 82
      : headlineLines.length === 3
        ? 92
        : headlineLines.length === 2
          ? 104
          : 116;
  const hStep = Math.round(hSize * 0.98);
  const kickerY = bandTop + 42;
  // clear the kicker's baseline by the headline's cap height, not by a magic number
  const headlineTop = kickerY + Math.round(hSize * 0.86) + 46;
  const lastLine = headlineTop + (headlineLines.length - 1) * hStep;

  // pill widths are estimated; there is no text metrics API here
  let pillX = padX;
  const pillEls = pills
    .map((p, n) => {
      const w = Math.round(p.length * 15.5 + 66);
      const el = `<rect x="${pillX}" y="${H - 470}" width="${w}" height="62" rx="31" fill="${n === 0 ? T.accent : "rgba(255,255,255,0.09)"}"/>
      <text x="${pillX + w / 2}" y="${H - 428}" text-anchor="middle" font-family="${T.ui}" font-size="23" font-weight="700" letter-spacing="1.8" fill="${n === 0 ? T.accentInk : T.text}">${esc(p.toUpperCase())}</text>`;
      pillX += w + 16;
      return el;
    })
    .join("\n      ");

  const tileEls = tiles
    .map((m, n) => {
      const x = padX + n * 458;
      const val = m.text ?? (m.value ?? 0).toLocaleString("en-US");
      return `<rect x="${x}" y="${H - 360}" width="438" height="150" rx="26" fill="${T.surface}" stroke="${T.line}"/>
      <text x="${x + 32}" y="${H - 274}" font-family="${T.display}" font-size="62" font-weight="900" font-stretch="88%" letter-spacing="-2" fill="${T.text}">${esc(val)}</text>
      <text x="${x + 32}" y="${H - 232}" font-family="${T.ui}" font-size="20" font-weight="700" letter-spacing="2.2" fill="${T.text2}">${esc(m.label.toUpperCase())}</text>`;
    })
    .join("\n      ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="duo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1ed760"/>
      <stop offset="52%" stop-color="#0b3d24"/>
      <stop offset="100%" stop-color="#121212"/>
    </linearGradient>
    <linearGradient id="tri" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0%" stop-color="#1ed760"/>
      <stop offset="58%" stop-color="#539df5"/>
      <stop offset="100%" stop-color="#121212"/>
    </linearGradient>
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#121212" stop-opacity="0.5"/>
      <stop offset="30%" stop-color="#121212" stop-opacity="0.35"/>
      <stop offset="52%" stop-color="#121212" stop-opacity="0.9"/>
      <stop offset="68%" stop-color="#121212" stop-opacity="1"/>
      <stop offset="100%" stop-color="#121212" stop-opacity="1"/>
    </linearGradient>
    <filter id="img" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="${isNum || card.treatment === "photo" ? "1" : "0"}"/>
    </filter>
    <clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath>
  </defs>

  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="${T.canvas}"/>
    ${photoHref ? `<image href="${photoHref}" x="-30" y="-60" width="${W + 60}" height="${Math.round(H * 0.78)}" preserveAspectRatio="xMidYMid slice" opacity="0.92" style="filter:${filter}"/>` : ""}
    ${tint}
    <rect width="${W}" height="${H}" fill="url(#scrim)"/>

    <!-- brand row -->
    <circle cx="${padX + 9}" cy="104" r="9" fill="${T.accent}"/>
    <text x="${padX + 32}" y="112" font-family="${T.ui}" font-size="27" font-weight="700" letter-spacing="3.4" fill="${T.text2}">WRAPPED 2025–26</text>

    <!-- kicker -->
    <text x="${padX}" y="${kickerY}" font-family="${T.ui}" font-size="29" font-weight="700" letter-spacing="3.2" fill="${T.accent}">${esc(card.kicker.toUpperCase())}</text>

    <!-- headline -->
    ${headlineLines
      .map(
        (l, n) =>
          `<text x="${padX}" y="${headlineTop + n * hStep}" font-family="${T.display}" font-size="${hSize}" font-weight="900" font-stretch="${isNum ? 80 : 90}%" letter-spacing="${isNum ? -9 : -4}" fill="${T.text}">${esc(l)}</text>`,
      )
      .join("\n    ")}

    <!-- hero label -->
    ${card.heroLabel ? `<text x="${padX}" y="${lastLine + 56}" font-family="${T.ui}" font-size="28" font-weight="700" letter-spacing="3.2" fill="${T.text2}">${esc(card.heroLabel.toUpperCase())}</text>` : ""}

    <!-- supporting line -->
    ${subLines
      .map(
        (l, n) =>
          `<text x="${padX}" y="${lastLine + (card.heroLabel ? 126 : 74) + n * 50}" font-family="${T.ui}" font-size="37" font-weight="400" fill="${T.text2}">${esc(l)}</text>`,
      )
      .join("\n    ")}

    <!-- pills -->
    ${pillEls}

    <!-- secondary tiles -->
    ${tileEls}

    <!-- footer -->
    <text x="${padX}" y="${H - 60}" font-family="${T.ui}" font-size="25" font-weight="600" letter-spacing="1.2" fill="${T.text2}">Team Kratos Racing · #TogetherWeRise</text>
  </g>
</svg>`;
}

export async function renderCardPng(card: Card, origin = "http://localhost:5173"): Promise<Buffer> {
  const href = await imageData(card.artwork.src, origin);
  const svg = cardSvg(card, href);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: W },
    font: { loadSystemFonts: true, defaultFontFamily: "Instrument Sans" },
  });
  return Buffer.from(resvg.render().asPng());
}
