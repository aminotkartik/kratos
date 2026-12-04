import { useEffect, useState } from "react";

/**
 * Preloads + decodes every image and the display fonts before playback.
 * Never blocks forever: after `maxWaitMs` it reports ready regardless, and the
 * playback clock is independent of asset state, so slow assets can't desync it.
 */
export function usePreload(urls: string[], maxWaitMs = 6000) {
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const total = urls.length + 1; // + fonts

  useEffect(() => {
    let alive = true;
    let n = 0;
    const bump = () => {
      n++;
      if (!alive) return;
      setLoaded(n);
      if (n >= total) setReady(true);
    };

    urls.forEach((u) => {
      const img = new Image();
      img.src = u;
      const p = typeof img.decode === "function" ? img.decode() : Promise.resolve();
      p.catch(() => undefined).finally(bump);
    });

    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load("400 1em Anton"),
          document.fonts.load("800 1em 'Barlow Condensed'"),
          document.fonts.load("600 1em 'Barlow Condensed'"),
          document.fonts.load("400 1em 'Share Tech Mono'"),
        ]).then(() => document.fonts.ready)
      : Promise.resolve();
    fonts.catch(() => undefined).finally(bump);

    const t = window.setTimeout(() => alive && setReady(true), maxWaitMs);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [urls, total, maxWaitMs]);

  return { ready, progress: Math.min(1, loaded / total) };
}
