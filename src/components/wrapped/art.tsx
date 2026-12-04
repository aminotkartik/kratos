import { useMemo } from "react";

/** Hand-built vector "screens" used as quick-flash inserts (CAD, CFD, PCB, gear, sanding disc). */

export function CadArt() {
  return (
    <svg viewBox="0 0 400 230" className="art art-cad" aria-hidden="true">
      <defs>
        <pattern id="cadgrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="var(--accent)" strokeOpacity=".15" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="400" height="230" fill="url(#cadgrid)" />
      <g fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        <circle className="draw" pathLength={1} cx="95" cy="150" r="38" />
        <circle className="draw" pathLength={1} cx="95" cy="150" r="21" />
        <circle className="draw" pathLength={1} cx="305" cy="150" r="42" />
        <circle className="draw" pathLength={1} cx="305" cy="150" r="24" />
        <path className="draw" pathLength={1} d="M30 164 L58 132 L130 120 L168 98 L204 82 L224 64 L262 64 L280 100 L346 118 L372 150 L346 160" />
        <path className="draw" pathLength={1} d="M200 124 L206 72 L234 68 L242 124" />
        <path className="draw" pathLength={1} d="M12 176 L108 166" />
        <path className="draw" pathLength={1} d="M330 74 L388 64 L388 96 L352 104" />
        <path className="draw" pathLength={1} d="M130 120 L130 150 M262 64 L280 100 M168 98 L168 150 M204 82 L204 150" strokeOpacity=".6" />
      </g>
      <g stroke="var(--warm)" strokeWidth="1" fill="none">
        <path d="M30 206 H372 M30 200 V212 M372 200 V212" />
      </g>
      <text x="200" y="222" textAnchor="middle" fill="var(--warm)" fontSize="10" fontFamily="ui-monospace, monospace" letterSpacing="2">
        L = ??? MM · REV_47_FINAL_v2_REAL
      </text>
    </svg>
  );
}

export function CfdArt() {
  const lines = useMemo(() => Array.from({ length: 11 }, (_, i) => 28 + i * 17), []);
  return (
    <svg viewBox="0 0 400 230" className="art art-cfd" aria-hidden="true">
      <rect width="400" height="230" fill="#0d0d0d" />
      {lines.map((y, i) => {
        const c = `hsl(${220 - i * 20}, 90%, 58%)`;
        const bend = Math.abs(y - 115) < 50 ? (y < 115 ? -34 : 30) * (1 - Math.abs(y - 115) / 60) : 0;
        return (
          <path
            key={i}
            className="flow"
            d={`M0 ${y} C 110 ${y}, 140 ${y + bend}, 200 ${y + bend} S 300 ${y}, 400 ${y}`}
            fill="none"
            stroke={c}
            strokeWidth="2.4"
            strokeLinecap="round"
            style={{ animationDelay: `${-i * 0.11}s` }}
          />
        );
      })}
      <ellipse cx="200" cy="115" rx="66" ry="26" fill="#121212" stroke="var(--text-2)" strokeOpacity=".7" />
      <text x="12" y="218" fill="var(--warm)" fontSize="11" fontFamily="ui-monospace, monospace" letterSpacing="1.5">
        SOLVER: RESIDUALS DIVERGED ▲
      </text>
    </svg>
  );
}

export function PcbArt() {
  return (
    <svg viewBox="0 0 400 230" className="art art-pcb" aria-hidden="true">
      <rect width="400" height="230" fill="#04100f" />
      <g fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path className="draw" pathLength={1} d="M10 40 H120 V92 H210 V58 H310 V128 H392" />
        <path className="draw" pathLength={1} d="M10 110 H70 V170 H170 V132 H250 V196 H392" />
        <path className="draw" pathLength={1} d="M10 200 H90 V150 M300 10 V58 M360 10 V90 H392" />
        <path className="draw" pathLength={1} d="M140 10 V40 M210 92 V132" strokeOpacity=".7" />
      </g>
      {[[120, 40], [210, 92], [310, 58], [70, 110], [170, 170], [250, 132], [90, 200], [392, 128]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5.5" fill="#121212" stroke="var(--warm)" strokeWidth="2" />
      ))}
      <rect x="170" y="70" width="60" height="40" rx="3" fill="#0b1a1f" stroke="var(--text-2)" strokeOpacity=".6" />
      <text x="200" y="94" textAnchor="middle" fill="var(--text-2)" fontSize="10" fontFamily="ui-monospace, monospace">
        BMS-?
      </text>
      <text x="12" y="222" fill="var(--warm)" fontSize="11" fontFamily="ui-monospace, monospace" letterSpacing="1.5">
        CONTINUITY: ??? (IT BEEPED ONCE)
      </text>
    </svg>
  );
}

function gearPath(cx: number, cy: number, r1: number, r2: number, n: number) {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = (Math.PI * 2) / n;
    const p = (ang: number, r: number) => `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
    pts.push(p(a, r1), p(a + w * 0.12, r2), p(a + w * 0.45, r2), p(a + w * 0.57, r1));
  }
  return `M${pts.join(" L")} Z`;
}

export function GearArt() {
  return (
    <svg viewBox="0 0 400 230" className="art art-gear" aria-hidden="true">
      <rect width="400" height="230" fill="#0a0d11" />
      <g className="gear-spin" style={{ transformOrigin: "140px 115px" }}>
        <path d={gearPath(140, 115, 70, 88, 14)} fill="#171B20" stroke="var(--text-2)" strokeWidth="2" />
        <circle cx="140" cy="115" r="26" fill="#121212" stroke="var(--accent)" strokeWidth="2" />
      </g>
      <g className="gear-spin-r" style={{ transformOrigin: "262px 142px" }}>
        <path d={gearPath(262, 142, 46, 60, 10)} fill="#171B20" stroke="var(--warm)" strokeWidth="2" />
        <circle cx="262" cy="142" r="16" fill="#121212" stroke="var(--warm)" strokeWidth="2" />
      </g>
      <text x="12" y="220" fill="var(--accent)" fontSize="11" fontFamily="ui-monospace, monospace" letterSpacing="1.5">
        SPINDLE: 2400 RPM · PATIENCE: 0
      </text>
    </svg>
  );
}

/** A sanding disc dressed up as a vinyl record. */
export function SanderDisc() {
  const holes = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return [200 + Math.cos(a) * 118, 200 + Math.sin(a) * 118] as const;
  });
  const inner = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    return [200 + Math.cos(a) * 62, 200 + Math.sin(a) * 62] as const;
  });
  return (
    <svg viewBox="0 0 400 400" className="sander-disc" aria-hidden="true">
      <defs>
        <filter id="grit" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 .75  0 0 0 0 .78  0 0 0 0 .82  0 0 0 1.6 -.55" />
        </filter>
        <radialGradient id="discbg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#3a424b" />
          <stop offset="1" stopColor="#1b2026" />
        </radialGradient>
        <clipPath id="discclip">
          <circle cx="200" cy="200" r="190" />
        </clipPath>
      </defs>
      <circle cx="200" cy="200" r="190" fill="url(#discbg)" stroke="var(--text-2)" strokeOpacity=".5" strokeWidth="3" />
      <rect x="0" y="0" width="400" height="400" filter="url(#grit)" clipPath="url(#discclip)" opacity=".9" />
      {[170, 140, 96].map((r) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#121212" strokeOpacity=".35" strokeWidth="1.5" />
      ))}
      {holes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="15" fill="#121212" stroke="var(--accent)" strokeOpacity=".7" strokeWidth="2" />
      ))}
      {inner.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7" fill="#121212" />
      ))}
      <circle cx="200" cy="200" r="34" fill="var(--accent)" />
      <circle cx="200" cy="200" r="9" fill="#121212" />
      <text x="200" y="152" textAnchor="middle" fill="#121212" fontSize="0" />
    </svg>
  );
}

/** Mechanical + electrical VS art */
export function ArcArt() {
  return (
    <svg viewBox="0 0 400 600" className="art-arc" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="var(--accent)" strokeLinecap="round" strokeLinejoin="round">
        <path className="bolt" d="M40 -10 L70 120 L30 150 L90 290 L50 320 L120 470 L80 610" strokeWidth="3" />
        <path className="bolt b2" d="M320 -10 L290 90 L340 140 L300 260 L350 300 L310 430 L360 610" strokeWidth="2" />
        <path className="bolt b3" d="M190 -10 L210 100 L170 180 L220 280 L180 380 L230 500 L200 610" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
