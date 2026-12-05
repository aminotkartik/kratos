import { useMemo } from "react";
import { photos, type Photo as PhotoT } from "../../../data/assets";
import { activeHour } from "../../../data/kratosWrapped";
import { useTimeline } from "../../../hooks/useChapterTimeline";
import { Kinetic, Photo } from "../primitives";

/** Parses "1:47 AM" → minutes since midnight */
function parseTime(s: string) {
  const m = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return 107;
  let h = parseInt(m[1], 10) % 12;
  if ((m[3] ?? "AM").toUpperCase() === "PM") h += 12;
  return h * 60 + parseInt(m[2], 10);
}

const nightFrames: PhotoT[] = [photos.car2023, photos.car2022, photos.carE01, photos.car2024, photos.car2018];

/** SCENE 08 — YOUR MOST ACTIVE HOUR */
export function ActiveHour() {
  const target = useMemo(() => parseTime(activeHour.time), []);
  // three full laps of the day, then freeze on the target minute
  const total = 3 * 1440 + target;
  const mins = useTimeline([
    { at: 0.15, value: 0 },
    { at: 1.6, value: total, ease: "outCubic" },
  ]);
  const m = Math.floor(mins) % 1440;
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const ampm = h24 < 12 ? "AM" : "PM";
  const hand = (mins / 1440) * 360;
  const frozen = mins >= total - 0.5;

  return (
    <section className="scene hour">
      {/* late-night montage — one still every 0.36s, so the workshop at 01:47
          registers as a room rather than a flicker */}
      {nightFrames.map((p, i) => (
        <div key={i} className={`night-cut ${i === nightFrames.length - 1 ? "last" : ""}`} style={{ ["--s" as string]: `${3.0 + i * 0.36}s` }}>
          <Photo photo={p} grade="night" move={i % 2 ? "left" : "right"} dur={1.6} />
        </div>
      ))}
      <div className="night-shade" />

      <div className="clock-ring" aria-hidden="true">
        <svg viewBox="0 0 400 400">
          {Array.from({ length: 96 }, (_, i) => {
            const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
            const big = i % 4 === 0;
            return (
              <line key={i} x1={200 + Math.cos(a) * (big ? 170 : 178)} y1={200 + Math.sin(a) * (big ? 170 : 178)} x2={200 + Math.cos(a) * 188} y2={200 + Math.sin(a) * 188} stroke={i >= 4 && i <= 12 ? "var(--warm)" : "var(--text-2)"} strokeOpacity={big ? 0.9 : 0.35} strokeWidth={big ? 2.5 : 1} />
            );
          })}
          <g transform={`rotate(${hand} 200 200)`}>
            <line x1="200" y1="200" x2="200" y2="22" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="200" cy="200" r="6" fill="var(--accent)" />
          </g>
        </svg>
      </div>

      <div className={`clock ${frozen ? "frozen" : ""}`}>
        <div className="clock-digits mono">
          <span>{String(h12).padStart(2, "0")}</span>
          <span className="colon">:</span>
          <span>{String(mm).padStart(2, "0")}</span>
          <small>{ampm}</small>
        </div>
        <div className="clock-rec mono">
          <i /> REC · {frozen ? "FROZEN" : "TIME-LAPSE"} · 24H
        </div>
      </div>

      <div className="hour-copy">
        <Kinetic text={activeHour.kicker} variant="slam" delay={1.75} stagger={0.03} className="hour-k" as="h2" />
        <Kinetic text={activeHour.line} variant="rise" delay={2.2} stagger={0.016} className="hour-l" as="p" />
      </div>

      <div className="hour-stamp mono" style={{ ["--s" as string]: 3.1 }}>
        <i /> {activeHour.time.toUpperCase()} · WORKSHOP · LIGHTS ON
      </div>
    </section>
  );
}
