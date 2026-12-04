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
  /** the rim colours, in order of prominence */
  hues: [string, string, string];
  /** the single accent the scene type keys off, so copy matches the field */
  accent: string;
  /** the room tone the arcs sit on */
  base: string;
  /** text colour that reads against this field */
  ink: string;
};

export const palettes: Record<string, Palette> = {
  // lime — the hero
  emerald: { accent: "#c8f04a", hues: ["#c8f04a", "#4ee39a", "#6d6bf5"], base: "#0a0b09", ink: "#e9ffcf" },
  // coral / amber for the cost beats
  ember: { accent: "#ffb04a", hues: ["#ff8a3d", "#ffc24a", "#e2564a"], base: "#0c0a09", ink: "#ffe9d2" },
  // cyan / blue for outreach and numbers
  cobalt: { accent: "#5fd8f5", hues: ["#4fd8f5", "#539df5", "#7b6cf6"], base: "#080b0c", ink: "#dcf6ff" },
  // rose for the sentimental middle
  rose: { accent: "#ff8fb0", hues: ["#ff7a9c", "#ffa9c9", "#a25cf5"], base: "#0b0809", ink: "#ffe3ec" },
  // violet for the closing
  violet: { accent: "#a78bfa", hues: ["#a78bfa", "#6d6bf5", "#42e0d0"], base: "#09080d", ink: "#ece7ff" },
};

/** deterministic per-seed jitter so consecutive chapters differ without noise */
const rand = (seed: number, i: number, n: number) => {
  const x = Math.sin((i + 1) * 12.9898 + (seed + 1) * 78.233 + n * 43.1) * 43758.5453;
  return x - Math.floor(x);
};

function Band({ edge, palette, seed }: { edge: "top" | "bottom"; palette: Palette; seed: number }) {
  const rings = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const hue = palette.hues[i % 3];
        const next = palette.hues[(i + 1) % 3];
        return {
          key: i,
          /* each ring is slightly smaller and further in than the last */
          inset: -2 + i * 13 + rand(seed, i, 1) * 3,
          /* the rim lands at a different radius per ring, creating the bands */
          stop: 40 + rand(seed, i, 2) * 6,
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
            animationDelay: `${r.delay}s`,
            animationDuration: `${r.dur}s`,
            rotate: `${r.tilt}deg`,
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
      {/* the deep centre that keeps the frame readable */}
      <div className="aurora-veil" />
      <div className="aurora-grain" />
    </div>
  );
}
