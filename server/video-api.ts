/**
 * `POST /api/video`         → start an export, returns `{ id }`
 * `GET  /api/video/:id`     → job state + progress
 * `GET  /api/video/:id/file`→ the MP4
 *
 * Kept framework-agnostic like `card-api.ts` so the same handler serves the Vite
 * dev/preview middleware and the production server.
 */
import { createJob, getJob, publicJob, readJobFile, videoDepsAvailable } from "./video";

type Res = {
  statusCode: number;
  setHeader: (k: string, v: string) => void;
  end: (b?: unknown) => void;
};

const json = (res: Res, code: number, body: unknown) => {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

export function isVideoRequest(pathname: string) {
  return pathname === "/api/video" || pathname.startsWith("/api/video/");
}

export async function handleVideoRequest(url: string, res: Res, origin: string): Promise<void> {
  const u = new URL(url, origin);

  if (u.pathname === "/api/video") {
    if (!videoDepsAvailable()) {
      json(res, 503, {
        state: "unavailable",
        error: "Video export is not available on this deployment.",
      });
      return;
    }
    const job = createJob({
      height: Number(u.searchParams.get("height") ?? 0) || undefined,
      fps: Number(u.searchParams.get("fps") ?? 0) || undefined,
      origin,
    });
    json(res, 202, publicJob(job));
    return;
  }

  const [, , , id, what] = u.pathname.split("/");
  const job = id ? getJob(id) : undefined;
  if (!job) {
    json(res, 404, { state: "error", error: "No such export." });
    return;
  }

  if (what === "file") {
    const body = await readJobFile(job);
    if (!body) {
      json(res, 409, publicJob(job));
      return;
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Length", String(body.length));
    res.setHeader("Content-Disposition", `attachment; filename="kratos-wrapped-2025-26.mp4"`);
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.end(body);
    return;
  }

  json(res, 200, publicJob(job));
}
