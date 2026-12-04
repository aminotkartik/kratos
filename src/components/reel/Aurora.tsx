import { useMemo } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   AURORA BACKDROP

   The colour field behind every chapter. Rather than scattered blobs, this
   draws what the references draw: two groups of concentric, iridescent arcs
   that hug the top and bottom edges of the frame and dissolve into a deep,
   near-black centre. The middle stays quiet so the type is always the loudest
   thing on screen.

   Each arc is a ring — a radial gradient that is transparent until it snaps to
   a coloured rim — and the rings stack to read as one blurred rainbow band.
   Palettes shift per chapter and cross-fade, which is what keeps the reel
   feeling continuous.
   ═══════════════════════════════════════════════════════════════════════════ */

export type Palette = {
  /** the rim spectrum, in wheel order — five stops so a band reads as a
      rainbow rather than a tint */
  hues: string[];
  /** the single accent the scene type keys off, so copy matches the field */
  accent: string;
  /** the room tone the arcs sit on */
  base: string;
  /** text colour that reads against this field */
  ink: string;
};

export const palettes: Record<string, Palette> = {
  /* every palette is a full spectrum, not a family. This is what stops the reel
     reading monochrome: adjacent rings sit at different points on the wheel, so
     even a "green" chapter contains cyan, blue and violet. */
  // lime → green → cyan → blue → violet   (the hero)
  emerald: { accent: "#c8f04a", hues: ["#c8f04a", "#3fe08b", "#38d9e8", "#4f8bf5", "#8b5cf6"], base: "#0a0b09", ink: "#eaffd8" },
  // amber → orange → coral → pink → violet   (cost / damage)
  ember: { accent: "#ffb04a", hues: ["#ffd23f", "#ffa53d", "#ff7a45", "#ff5c8a", "#c04cf0"], base: "#0c0a09", ink: "#ffe9d2" },
  // cyan → azure → blue → indigo → violet   (numbers / outreach)
  cobalt: { accent: "#4fe3f5", hues: ["#4fe3f5", "#3fb4f5", "#4f7cf5", "#7b5cf0", "#b45cf0"], base: "#080b0c", ink: "#dcf6ff" },
  // pink → coral → magenta → violet → cyan   (the sentimental middle)
  rose: { accent: "#ff8fb0", hues: ["#ff7a9c", "#ff9a6e", "#ff6ec7", "#a25cf5", "#46e0d8"], base: "#0b0809", ink: "#ffe3ec" },
  // violet → indigo → blue → cyan → green   (the closing)
  violet: { accent: "#b07cfa", hues: ["#b07cfa", "#7b6cf5", "#4f8bf5", "#3fd6e0", "#7ef0a8"], base: "#09080d", ink: "#ece7ff" },
};

/** deterministic per-seed jitter so consecutive chapters differ without noise */
const rand = (seed: number, i: number, n: number) => {
  const x = Math.sin((i + 1) * 12.9898 + (seed + 1) * 78.233 + n * 43.1) * 43758.5453;
  return x - Math.floor(x);
};

function Band({ edge, palette, seed }: { edge: "top" | "bottom"; palette: Palette; seed: number }) {
  const rings = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const hue = palette.hues[i % palette.hues.length];
        const next = palette.hues[(i + 1) % palette.hues.length];
        return {
          key: i,
          /* each ring is slightly smaller and further in than the last */
          inset: -4 + i * 10 + rand(seed, i, 1) * 2.5,
          /* the rim lands at a different radius per ring, creating the bands */
          stop: 36 + rand(seed, i, 2) * 5,
          hue,
          next,
          delay: -rand(seed, i, 3) * 14,
          dur: 22 + rand(seed, i, 4) * 10,
          tilt: (edge === "top" ? -1 : 1) * (1 + rand(seed, i, 5) * 2),
        };
      }),
    [palette, seed, edge],
  );

  return (
    <div className={`aurora-band ${edge}`} aria-hidden="true">
      {rings.map((r) => (
        <i
          key={r.key}
          style={{
            inset: `${r.inset}% -18%`,
            background: `radial-gradient(ellipse 62% 100% at 50% ${
              edge === "top" ? "0%" : "100%"
            }, transparent ${r.stop}%, ${r.hue} ${r.stop + 4}%, ${r.next} ${
              r.stop + 7
            }%, ${r.hue} ${r.stop + 9}%, transparent ${r.stop + 15}%)`,
            ["--rd" as string]: `${r.delay}s`,
            animationDuration: `${r.dur}s`,
            rotate: `${r.tilt}deg`,
          }}
        />
      ))}
    </div>
  );
}

/** One spilled ribbon. Each is a long, soft, sloping sheet of colour that
 *  travels across the frame once — the "paint running between slides" beat. */
function Ribbons({ palette, seed }: { palette: Palette; seed: number }) {
  const ribbons = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        key: i,
        hue: palette.hues[(i * 2 + 1) % palette.hues.length],
        next: palette.hues[(i * 2 + 2) % palette.hues.length],
        /* spread them vertically so they arrive at different heights */
        top: -24 + i * 26 + rand(seed, i, 6) * 12,
        slope: -22 + rand(seed, i, 7) * 30,
        delay: i * 0.13,
        dur: 1.3 + rand(seed, i, 8) * 0.4,
        thick: 22 + rand(seed, i, 9) * 16,
      })),
    [palette, seed],
  );

  return (
    <div className="aurora-ribbons" aria-hidden="true">
      {ribbons.map((r) => (
        <i
          key={r.key}
          style={{
            top: `${r.top}%`,
            height: `${r.thick}%`,
            rotate: `${r.slope}deg`,
            background: `linear-gradient(96deg, transparent 0%, ${r.hue} 22%, ${r.next} 48%, ${r.hue} 70%, transparent 100%)`,
            ["--rd" as string]: `${r.delay}s`,
            animationDuration: `${r.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Aurora({ palette, seed }: { palette: Palette; seed: number }) {
  return (
    <div
      className="aurora"
      aria-hidden="true"
      style={{ ["--base" as string]: palette.base, ["--ink" as string]: palette.ink }}
    >
      <div className="aurora-field" key={seed}>
        <Band edge="top" palette={palette} seed={seed} />
        <Band edge="bottom" palette={palette} seed={seed + 7} />
      </div>
      {/* the ribbons sweep in on every chapter change, underneath the veil so
          they glow through it rather than sitting on top of the copy */}
      <div key={`rb-${seed}`} className="aurora-sweep">
        <Ribbons palette={palette} seed={seed} />
      </div>
      {/* the deep centre that keeps the frame readable */}
      <div className="aurora-veil" />
      <div className="aurora-grain" />
    </div>
  );
}
