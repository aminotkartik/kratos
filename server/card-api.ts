import { buildCards } from "../src/data/recap";
import { renderCardPng } from "./card";

type Res = {
  statusCode: number;
  setHeader: (k: string, v: string) => void;
  end: (b?: unknown) => void;
};

/**
 * `GET /api/card?i=0`    → PNG of the card at that index
 * `GET /api/card?id=...` → same, addressed by card id
 * `GET /api/card.json`   → the card list, so other clients can rebuild the story
 *
 * `origin` is used to resolve bundled asset URLs to fetchable http URLs.
 */
export async function handleCardRequest(url: string, res: Res, origin: string): Promise<void> {
  const u = new URL(url, origin);

  if (u.pathname === "/api/card.json") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(buildCards().map((c) => ({ id: c.id, kicker: c.kicker, headline: c.headline }))));
    return;
  }

  const cards = buildCards();
  const byId = u.searchParams.get("id");
  const idx = Number(u.searchParams.get("i") ?? 0);
  const card = byId ? cards.find((c) => c.id === byId) : cards[idx];

  if (!card) {
    res.statusCode = 404;
    res.end("No such card");
    return;
  }

  const png = await renderCardPng(card, origin);
  res.statusCode = 200;
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=60");
  res.setHeader("Content-Disposition", `inline; filename="kratos-wrapped-${card.id}.png"`);
  res.end(png);
}
