/**
 * Production entry point.
 *
 * Serves the built single-file recap (`dist/index.html`) plus the share-image
 * API, so the whole product is one deployable process:
 *
 *   npm run build && npm start
 *   PORT=8080 npm start
 *
 * The image endpoint is pre-rendered at boot for every card, because the bundle
 * inlines assets as data URLs that are only available in the browser graph.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { buildCards } from "../src/data/recap";
import { renderCardPng } from "./card";
import { handleVideoRequest, isVideoRequest } from "./video-api";

const PORT = Number(process.env.PORT ?? 4173);
const DIST = path.resolve(process.cwd(), "dist");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
};

async function main() {
  // Render every card once at boot. Artwork is inlined as data URLs by the
  // server build, so this needs no network and no browser.
  const origin = `http://127.0.0.1:${PORT}`;
  const cards = buildCards();
  const pngs = new Map<string, Buffer>();
  await Promise.all(cards.map(async (c) => pngs.set(c.id, await renderCardPng(c, origin))));
  console.log(`[wrapped] rendered ${pngs.size} share cards`);

  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", origin);

    /* share images — served from the pre-rendered cache */
    if (url.pathname === "/api/card") {
      const byId = url.searchParams.get("id");
      const idx = Number(url.searchParams.get("i") ?? 0);
      const card = byId ? cards.find((c) => c.id === byId) : cards[idx];
      const png = card ? pngs.get(card.id) : undefined;
      if (!card || !png) {
        res.writeHead(404).end("No such card");
        return;
      }
      res.writeHead(200, {
        "content-type": "image/png",
        "cache-control": "public, max-age=3600",
        "content-disposition": `inline; filename="kratos-wrapped-${card.id}.png"`,
        "content-length": png.length,
      });
      res.end(png);
      return;
    }

    /* video export: jobs are keyed by id, so any instance that started one
       can serve its progress and its file */
    if (isVideoRequest(url.pathname)) {
      await handleVideoRequest(req.url ?? "/", res, origin);
      return;
    }

    /* card index, for other clients */
    if (url.pathname === "/api/card.json") {
      res.writeHead(200, { "content-type": MIME[".json"] });
      res.end(JSON.stringify(cards.map((c) => ({ id: c.id, kicker: c.kicker, headline: c.headline }))));
      return;
    }

    /* static assets + SPA fallback */
    let filePath = path.join(DIST, decodeURIComponent(url.pathname));
    try {
      const s = await stat(filePath);
      if (s.isDirectory()) filePath = path.join(filePath, "index.html");
    } catch {
      filePath = path.join(DIST, "index.html");
    }
    try {
      const body = await readFile(filePath);
      res.writeHead(200, {
        "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream",
        "cache-control": filePath.endsWith("index.html") ? "no-cache" : "public, max-age=31536000, immutable",
      });
      res.end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  });

  server.listen(PORT, "0.0.0.0", () => console.log(`[wrapped] http://0.0.0.0:${PORT}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
