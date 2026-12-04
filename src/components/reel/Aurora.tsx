import { useMemo } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   AURORA BACKDROP
   The full-bleed colour field behind every slide. Two stacked layers of blobs
   drift on long, offset loops so the field never visibly repeats; the palette
   changes per slide and cross-fades, which is what makes the reel feel
   continuous rather than a series of cards.
   ═══════════════════════════════════════════════════════════════════════════ */

export type Palette = {
  /** dominant hues, in order of prominence */
  hues: [string, string, string];
  /** the room tone the blobs sit on */
  base: string;
  /** text colour that reads against this field */
  ink: string;
};

export const palettes: Record<string, Palette> = {
  // deep green — the hero
  emerald: { hues: ["#1ed760", "#7ef2a4", "#1f8f52"], base: "#101a13", ink: "#dfffe8" },
  // molten amber for the cost/damage beats
  ember: { hues: ["#ffa42b", "#ff7a45", "#c9342b"], base: "#1a1310", ink: "#fff0dc" },
  // electric blue for outreach
  cobalt: { hues: ["#539df5", "#7b7cf7", "#1f5bb5"], base: "#0f141c", ink: "#e2f0ff" },
  // rose for the sentimental middle
  rose: { hues: ["#f3727f", "#ff9ec4", "#a63a63"], base: "#1a1013", ink: "#ffe6ec" },
  // violet for the closing
  violet: { hues: ["#a78bfa", "#6d6bf5", "#4c2ea8"], base: "#12101c", ink: "#ece7ff" },
};

export function Aurora({ palette, seed }: { palette: Palette; seed: number }) {
  // a new seed per slide nudges the blob positions so consecutive slides differ
  const blobs = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin((i + 1) * 12.9898 + (seed + 1) * 78.233 + n * 43.1) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          x: 8 + r(1) * 84,
          y: 6 + r(2) * 88,
          size: 46 + r(3) * 52,
          hue: Math.floor(r(4) * 3),
          delay: -r(5) * 18,
          dur: 16 + r(6) * 14,
        };
      }),
    [seed],
  );

  return (
    <div className="aurora" aria-hidden="true" style={{ ["--base" as string]: palette.base }}>
      <div className="aurora-layer" key={seed}>
        {blobs.map((b, i) => (
          <i
            key={i}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}%`,
              height: `${b.size * 0.78}%`,
              background: `radial-gradient(circle at 50% 50%, ${palette.hues[b.hue]}, transparent 68%)`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.dur}s`,
            }}
          />
        ))}
      </div>
      <div className="aurora-veil" />
      <div className="aurora-grain" />
    </div>
  );
}
