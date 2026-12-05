import { memo, useMemo, type CSSProperties, type ReactNode } from "react";
import type { Photo as PhotoT } from "../../data/assets";
import { useCounter, useTimeline } from "../../hooks/useChapterTimeline";

const cx = (...a: Array<string | false | null | undefined>) => a.filter(Boolean).join(" ");
const rand = (i: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ───────────────────────── Photo ───────────────────────── */
type Move = "in" | "out" | "left" | "right" | "up" | "still";
export function Photo({
  photo,
  move = "in",
  grade = "cyan",
  dur = 8,
  className,
  style,
  blur,
}: {
  photo: PhotoT;
  move?: Move;
  grade?: "cyan" | "warm" | "mono" | "night" | "none" | "red" | "sil" | "duo";
  dur?: number;
  className?: string;
  style?: CSSProperties;
  blur?: boolean;
}) {
  return (
    <div className={cx("photo", `grade-${grade}`, className)} style={style}>
      <img
        src={photo.src}
        alt={photo.alt}
        draggable={false}
        decoding="async"
        className={cx(`kb-${move}`, blur && "photo-blur")}
        style={{ objectPosition: photo.pos ?? "50% 50%", ["--kb" as string]: `${dur}s` }}
      />
    </div>
  );
}

/* ───────────────────────── Kinetic typography ───────────────────────── */
type KVariant = "slam" | "rise" | "slide" | "slideR" | "drop" | "scan" | "type";
export const Kinetic = memo(function Kinetic({
  text,
  variant = "slam",
  delay = 0,
  stagger = 0.03,
  className,
  as: Tag = "div",
  style,
}: {
  text: string;
  variant?: KVariant;
  delay?: number;
  stagger?: number;
  className?: string;
  as?: "div" | "h1" | "h2" | "h3" | "p" | "span";
  style?: CSSProperties;
}) {
  const words = text.split(" ");
  let idx = 0;
  return (
    <Tag
      className={cx("kin", `kin-${variant}`, className)}
      aria-label={text}
      style={{ ["--d" as string]: `${delay}s`, ["--st" as string]: `${stagger}s`, ...style }}
    >
      {words.map((w, wi) => (
        <span key={wi} className="k-w" aria-hidden="true">
          {Array.from(w).map((ch, ci) => (
            <span key={ci} className="k-ch" style={{ ["--i" as string]: idx++ }}>
              {ch}
            </span>
          ))}
          {wi < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
});

/* ───────────────────────── Counter ───────────────────────── */

/* Every count-up in the reel runs 10% slower than its scene asks for: the digits
   were arriving a touch before the eye could follow them. One multiplier here
   keeps that single-sourced instead of re-tuning each call site. */
const COUNT_SLOW = 1.1;

export function Counter({
  to,
  from = 0.2,
  dur = 1.3,
  pad = 0,
  className,
  ease,
}: {
  to: number;
  from?: number;
  dur?: number;
  pad?: number;
  className?: string;
  ease?: "outQuart" | "outCubic" | "inOutCubic" | "linear";
}) {
  const v = useCounter(to, from, from + dur * COUNT_SLOW, ease ?? "outQuart");
  const s = String(Math.round(v)).padStart(pad, "0");
  return (
    <span className={cx("counter", className)} aria-label={String(to)}>
      <span aria-hidden="true">{s}</span>
    </span>
  );
}

/** Renders "100^1/2" as 100 with a ½ exponent. Plain values pass through. */
export function ExpValue({ value }: { value: string | number }) {
  const s = String(value);
  const m = s.match(/^(.*)\^(.+)$/);
  if (!m) return <>{s}</>;
  const exp = m[2] === "1/2" ? "½" : m[2];
  return (
    <>
      {m[1]}
      <sup className="expo">{exp}</sup>
    </>
  );
}

/* ───────────────────────── Tachometer ───────────────────────── */
const polar = (a: number, r: number) => {
  const rad = (a * Math.PI) / 180;
  return [200 + r * Math.cos(rad), 200 + r * Math.sin(rad)] as const;
};
const arc = (v0: number, v1: number, r: number) => {
  const a0 = 135 + 270 * v0;
  const a1 = 135 + 270 * v1;
  const [x0, y0] = polar(a0, r);
  const [x1, y1] = polar(a1, r);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

export function Tachometer({ value, className, label = "x1000 r/min", maxRpm = 12000 }: { value: number; className?: string; label?: string; maxRpm?: number }) {
  const angle = 135 + 270 * value;
  const red = value > 0.76;
  const ticks = useMemo(
    () =>
      Array.from({ length: 61 }, (_, i) => {
        const v = i / 60;
        const major = i % 5 === 0;
        const [x0, y0] = polar(135 + 270 * v, major ? 150 : 158);
        const [x1, y1] = polar(135 + 270 * v, 170);
        return { x0, y0, x1, y1, major, hot: v >= 0.75 };
      }),
    [],
  );
  const labels = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const [x, y] = polar(135 + 270 * (i / 12), 128);
        return { x, y, n: i, hot: i >= 9 };
      }),
    [],
  );
  return (
    <svg viewBox="0 0 400 400" className={cx("tacho", red && "tacho-hot", className)} role="img" aria-label="Tachometer">
      <defs>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="dialbg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1b1b1b" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0d0d0d" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="192" fill="url(#dialbg)" stroke="var(--text-2)" strokeOpacity="0.25" strokeWidth="2" />
      <circle cx="200" cy="200" r="184" fill="none" stroke="var(--accent)" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="2 6" />
      <path d={arc(0, 1, 176)} fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="6" strokeLinecap="round" />
      <path d={arc(0.75, 1, 176)} fill="none" stroke="var(--warm)" strokeOpacity="0.9" strokeWidth="6" strokeLinecap="round" />
      <path
        d={arc(0, 1, 176)}
        pathLength={1}
        fill="none"
        stroke={red ? "var(--warm)" : "var(--accent)"}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${Math.max(0.0001, value)} 1.2`}
        filter="url(#glow)"
      />
      {ticks.map((t, i) => (
        <line key={i} x1={t.x0} y1={t.y0} x2={t.x1} y2={t.y1} stroke={t.hot ? "var(--warm)" : "var(--text-2)"} strokeOpacity={t.major ? 0.95 : 0.4} strokeWidth={t.major ? 3 : 1.2} />
      ))}
      {labels.map((l) => (
        <text key={l.n} x={l.x} y={l.y} fill={l.hot ? "var(--warm)" : "var(--text-2)"} fontSize="19" textAnchor="middle" dominantBaseline="middle" className="tacho-num" fontFamily="var(--w-font-ui)" fontWeight="600">
          {l.n}
        </text>
      ))}
      <text x="200" y="262" textAnchor="middle" className="tacho-rpm" fill={red ? "var(--warm)" : "#fff"} fontSize="40" fontFamily="var(--w-font-display)" fontWeight="800" letterSpacing="-1">
        {String(Math.round(value * maxRpm)).padStart(5, "0")}
      </text>
      <text x="200" y="284" textAnchor="middle" fill="var(--text-2)" fontSize="12" className="tacho-num" letterSpacing="3" fontFamily="var(--w-font-ui)" fontWeight="700">
        {label.toUpperCase()}
      </text>
      <g transform={`rotate(${angle} 200 200)`} filter="url(#glow)">
        <polygon points="205,196 182,200 205,204 322,200.8 322,199.2" fill={red ? "var(--warm)" : "var(--accent)"} />
        <line x1="152" y1="200" x2="186" y2="200" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx="200" cy="200" r="15" fill="#121212" stroke="var(--text-2)" strokeWidth="3" />
      <circle cx="200" cy="200" r="5" fill={red ? "var(--warm)" : "var(--accent)"} />
    </svg>
  );
}

/* ───────────────────────── Waveform ───────────────────────── */
export function Waveform({ bars = 48, className, seed = 3, playing = true }: { bars?: number; className?: string; seed?: number; playing?: boolean }) {
  const items = useMemo(
    () =>
      Array.from({ length: bars }, (_, i) => {
        const env = 0.35 + 0.65 * Math.abs(Math.sin(i / 5.5 + seed));
        return {
          hi: 0.25 + rand(i, seed) * 0.75 * env + 0.1,
          lo: 0.08 + rand(i + 99, seed) * 0.2,
          dur: 0.35 + rand(i + 7, seed) * 0.5,
        };
      }),
    [bars, seed],
  );
  return (
    <div className={cx("wf", className, !playing && "wf-off")} aria-hidden="true">
      {items.map((b, i) => (
        <span key={i} style={{ ["--hi" as string]: b.hi, ["--lo" as string]: b.lo, ["--dur" as string]: `${b.dur}s`, ["--i" as string]: i }} />
      ))}
    </div>
  );
}

/* ───────────────────────── Sparks / particles ───────────────────────── */
export function Sparks({ count = 30, seed = 1, color = "var(--accent)", className, origin = "bottom" }: { count?: number; seed?: number; color?: string; className?: string; origin?: "bottom" | "center" | "point" }) {
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = rand(i, seed) * Math.PI * 2;
        const dist = 12 + rand(i + 31, seed) * 45;
        return {
          x: origin === "bottom" ? rand(i + 5, seed) * 100 : origin === "center" ? 50 : 50,
          y: origin === "bottom" ? 100 : 50,
          dx: origin === "bottom" ? (rand(i + 11, seed) - 0.5) * 20 : Math.cos(a) * dist,
          dy: origin === "bottom" ? -(30 + rand(i + 13, seed) * 70) : Math.sin(a) * dist,
          s: 0.15 + rand(i + 17, seed) * 0.45,
          d: 1.2 + rand(i + 19, seed) * 1.6,
          dl: rand(i + 23, seed) * 2,
        };
      }),
    [count, seed, origin],
  );
  return (
    <div className={cx("sparks", className)} aria-hidden="true" style={{ color }}>
      {parts.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            ["--dx" as string]: `${p.dx}vmin`,
            ["--dy" as string]: `${p.dy}vmin`,
            ["--sz" as string]: `${p.s}vmin`,
            ["--dur" as string]: `${p.d}s`,
            ["--dl" as string]: `${p.dl}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── misc ───────────────────────── */
export function Tag({ children, tone = "cyan", className }: { children: ReactNode; tone?: "cyan" | "orange" | "silver" | "blue"; className?: string }) {
  return <span className={cx("tag", `tag-${tone}`, className)}>{children}</span>;
}

/** gauge 0..1 driven by the chapter clock */
export function useGauge(target: number, from: number, to: number) {
  return useTimeline([
    { at: from, value: 0 },
    { at: to, value: target, ease: "outCubic" },
  ]);
}

export { cx, rand };
