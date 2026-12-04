import { useEffect, useRef, useState, type ReactNode } from "react";
import { photos } from "../../data/assets";

/* ═══════════════════════════════════════════════════════════════════════════
   Small primitives shared by the gallery
   ═══════════════════════════════════════════════════════════════════════════ */

/** Spotify-style mark, drawn inline so the frame never waits on an asset. */
export function SpotifyGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm4.82 15.15a.78.78 0 0 1-1.08.26c-2.95-1.8-6.66-2.21-11.03-1.21a.79.79 0 1 1-.35-1.53c4.78-1.09 8.9-.62 12.2 1.4.37.22.49.71.26 1.08Zm1.28-3.05a.97.97 0 0 1-1.34.32c-3.37-2.07-8.52-2.67-12.5-1.46a.98.98 0 0 1-.57-1.87c4.55-1.38 10.22-.71 14.09 1.67.46.28.61.88.32 1.34Zm.11-3.2c-4.05-2.4-10.72-2.63-14.58-1.46a1.17 1.17 0 1 1-.68-2.24c4.44-1.35 11.8-1.09 16.45 1.67a1.17 1.17 0 0 1-1.19 2.01Z" />
    </svg>
  );
}

export function Icon({ name, className }: { name: "share" | "download" | "play" | "plus" | "arrow"; className?: string }) {
  const paths: Record<string, ReactNode> = {
    share: <path d="M12 16V4m0 0 4 4m-4-4L8 8M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />,
    download: <path d="M12 4v10m0 0 4-4m-4 4-4-4M5 17v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" />,
    play: <path d="M8 5.5v13l11-6.5-11-6.5Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M5 12h13m0 0-5-5m5 5-5 5" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   9:16 STORY FRAME
   ═══════════════════════════════════════════════════════════════════════════ */

export function Frame({
  caption,
  meta,
  number,
  children,
  showSafeZones = false,
  chrome = true,
}: {
  caption: string;
  meta?: string;
  number?: string;
  children: ReactNode;
  showSafeZones?: boolean;
  /** share frames export without story chrome, so they read clean on a feed */
  chrome?: boolean;
}) {
  return (
    <div className="ds-frame-shell">
      <div className="ds-frame">
        {/* top progress bar + brand row — never covers content */}
        {chrome && <div className="ds-f-top">
          <div className="ds-segs" aria-hidden="true">
            <span className="ds-seg on" />
            <span className="ds-seg fill">
              <i style={{ width: "62%" }} />
            </span>
            <span className="ds-seg" />
            <span className="ds-seg" />
            <span className="ds-seg" />
          </div>
          <div className="ds-f-brand">
            <SpotifyGlyph />
            <span>Wrapped 2026</span>
          </div>
        </div>}

        {children}

        {showSafeZones && (
          <div className="ds-safe" aria-hidden="true">
            <div className="ds-safe-top-zone" />
            <div className="ds-safe-bot-zone" />
            <div className="ds-safe-tag">SAFE ZONE</div>
          </div>
        )}
      </div>
      <div className="ds-frame-cap">
        <b>{caption}</b>
        {meta && <span>· {meta}</span>}
        {number && <span className="ds-frame-num">{number}</span>}
      </div>
    </div>
  );
}

/* ── animated counter (tabular numerals, no horizontal shift) ─────────────── */
export function CountUp({
  to,
  duration = 1500,
  delay = 0,
  format = (n: number) => Math.round(n).toLocaleString("en-US"),
  suffix,
}: {
  to: number;
  duration?: number;
  delay?: number;
  format?: (n: number) => string;
  suffix?: ReactNode;
}) {
  const [v, setV] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cancelAnimationFrame(raf.current);
    if (reduced) {
      setV(to);
      return;
    }
    setV(0);
    start.current = 0;
    const ease = (t: number) => 1 - Math.pow(1 - t, 4);

    const tick = (now: number) => {
      if (!start.current) start.current = now + delay;
      const t = Math.min(1, Math.max(0, (now - start.current) / duration));
      setV(to * ease(t));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to, duration, delay]);

  return (
    <>
      {format(v)}
      {suffix}
    </>
  );
}

/** Counter that can be replayed on demand (used in the motion section). */
export function ReplayCounter({ to, label, note, duration = 1500 }: { to: number; label: string; note: string; duration?: number }) {
  const [key, setKey] = useState(0);
  return (
    <div className="ds-motion-cell">
      <div className="ds-motion-num">
        <CountUp key={key} to={to} duration={duration} />
      </div>
      <div className="ds-motion-lbl">{label}</div>
      <div className="ds-motion-note">{note}</div>
      <button className="ds-replay" onClick={() => setKey((k) => k + 1)}>
        Replay
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   The six story frames
   ═══════════════════════════════════════════════════════════════════════════ */

/** 01 — the hero stat: one number, one anchor. */
export function FrameHeroStat({ showSafe }: { showSafe: boolean }) {
  return (
    <Frame caption="Hero stat" meta="single anchor" number="01" showSafeZones={showSafe}>
      <div className="ds-f-art ds-f-art-duo">
        <img src={photos.carE01.src} alt="" aria-hidden="true" style={{ objectPosition: "62% 55%" }} />
        <div className="ds-f-tint" />
        <div className="ds-f-scrim" />
      </div>
      <div className="ds-f-body">
        <div className="ds-f-kicker accent">Your year in numbers</div>
        <div className="ds-f-hero">
          <CountUp to={128406} />
        </div>
        <div className="ds-f-label">Minutes listened</div>
        <p className="ds-f-sub">That is 89 days of straight playback. Sleep was not on the track list.</p>
        <div className="ds-pill-row">
          <span className="ds-pill solid">Top 1% of listeners</span>
          <span className="ds-pill">18% more than 2025</span>
        </div>
      </div>
      <div className="ds-f-foot">
        <div className="ds-actions">
          <button className="ds-btn ds-btn-primary">
            <Icon name="share" /> Share this stat
          </button>
          <button className="ds-btn ds-btn-ghost" aria-label="Download frame">
            <Icon name="download" />
          </button>
        </div>
      </div>
    </Frame>
  );
}

/** 02 — album-art anchored top artist. */
export function FrameTopArtist({ showSafe }: { showSafe: boolean }) {
  return (
    <Frame caption="Top artist" meta="art-led" number="02" showSafeZones={showSafe}>
      <div className="ds-f-body" style={{ paddingTop: "22cqw" }}>
        <div className="ds-f-kicker">Your top artist</div>
        <div style={{ marginTop: "3cqw", position: "relative", width: "72%" }}>
          <div className="ds-f-square">
            <img src={photos.stage.src} alt="" aria-hidden="true" style={{ objectPosition: "50% 25%" }} />
            <span className="ds-f-rank">01</span>
          </div>
        </div>
        <div className="ds-f-label" style={{ fontSize: "8.4cqw", marginTop: "4.2cqw" }}>
          Team Kratos
        </div>
        <p className="ds-f-sub" style={{ marginTop: "1.6cqw" }}>
          21,884 minutes · 0 skips. You never once considered a different artist.
        </p>
        <div className="ds-meter" style={{ marginTop: "3cqw" }} aria-hidden="true">
          <i style={{ width: "94%" }} />
        </div>
        <div className="ds-pill-row">
          <span className="ds-pill info">Top genre: workshop core</span>
        </div>
      </div>
      <div className="ds-f-foot">
        <div className="ds-actions">
          <button className="ds-btn ds-btn-primary">
            <Icon name="share" /> Share
          </button>
          <button className="ds-btn ds-btn-ghost" aria-label="Add to favourites">
            <Icon name="plus" />
          </button>
        </div>
      </div>
    </Frame>
  );
}

/** 03 — top five, ranked bars. */
export function FrameTopFive({ showSafe }: { showSafe: boolean }) {
  const rows = [
    { name: "Orbital Overtime", val: "4,201", pct: 100 },
    { name: "Grit 80 — 240", val: "3,880", pct: 92 },
    { name: "Carbon Dust Lullaby", val: "3,412", pct: 81 },
    { name: "Last Minute Engineering", val: "2,977", pct: 71 },
    { name: "Torque & Tears", val: "2,540", pct: 60 },
  ];
  return (
    <Frame caption="Top five" meta="ranked list" number="03" showSafeZones={showSafe}>
      <div className="ds-f-body">
        <div className="ds-f-kicker">Your top songs</div>
        <div className="ds-f-label" style={{ fontSize: "7.4cqw", marginTop: "2.6cqw" }}>
          Played on repeat
        </div>
        <div className="ds-chart">
          {rows.map((r, i) => (
            <div className="ds-chart-row" key={r.name}>
              <span className="ds-chart-name">
                <span style={{ color: i === 0 ? "var(--w-accent)" : "#6f6f6f", fontFamily: "var(--w-font-mono)", marginRight: "2cqw" }}>
                  {i + 1}
                </span>
                {r.name}
              </span>
              <span className="ds-chart-val">{r.val}</span>
              <span className="ds-chart-track">
                <i style={{ width: `${r.pct}%` }} />
              </span>
            </div>
          ))}
        </div>
        <div className="ds-f-stack" style={{ paddingBottom: "18cqw", marginTop: "4.6cqw" }}>
          <div className="ds-f-tile">
            <b>
              <CountUp to={184} />
            </b>
            <span>Different songs</span>
          </div>
          <div className="ds-f-tile">
            <b>
              <CountUp to={62} />
            </b>
            <span>Hours in loop</span>
          </div>
        </div>
      </div>
      <div className="ds-f-foot">
        <div className="ds-actions">
          <button className="ds-btn ds-btn-primary">
            <Icon name="share" /> Share your top five
          </button>
        </div>
      </div>
    </Frame>
  );
}

/** 04 — listening personality, the shareable card. */
export function FrameShareCard({ showSafe }: { showSafe: boolean }) {
  return (
    <Frame caption="Share frame" meta="exports with no chrome" number="04" showSafeZones={showSafe} chrome={false}>
      <div className="ds-share">
        <div className="ds-share-top">
          <span className="ds-share-brand">Wrapped 2026</span>
          <span className="ds-pill solid">
            <SpotifyGlyph className="" /> Recap
          </span>
        </div>

        <div className="ds-share-mid">
          <div className="ds-f-kicker">Your listening personality</div>
          <div
            className="ds-f-hero sm"
            style={{ fontSize: "19cqw", lineHeight: 0.84, marginTop: "2.4cqw" }}
          >
            THE NIGHT
            <br />
            <span style={{ color: "var(--w-accent)" }}>SHIFT</span>
          </div>
          <p className="ds-f-sub" style={{ maxWidth: "30ch" }}>
            You listen loudest between 11 PM and 3 AM. 74% of your minutes happened after dark.
          </p>
          <div className="ds-share-pair">
            <img src={photos.car2023.src} alt="" aria-hidden="true" />
            <div style={{ display: "flex", flexDirection: "column", gap: "1.6cqw" }}>
              <span className="ds-pill warm">Most active: 12 AM</span>
              <span className="ds-pill">6,204 tracks</span>
            </div>
          </div>
        </div>

        <div className="ds-share-foot">
          <div style={{ display: "flex", flexDirection: "column", gap: "1cqw" }}>
            <span>@yourhandle · 2026</span>
            <span style={{ color: "var(--w-accent)" }}>spotify.com/wrapped</span>
          </div>
          <div className="ds-share-qr" aria-hidden="true">
            {Array.from({ length: 25 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/** 05 — genre / duotone art treatment over the stat. */
export function FrameGenre({ showSafe }: { showSafe: boolean }) {
  return (
    <Frame caption="Genre reveal" meta="duotone art" number="05" showSafeZones={showSafe}>
      <div className="ds-f-art">
        <img src={photos.car2024.src} alt="" aria-hidden="true" style={{ objectPosition: "50% 60%" }} />
        <div className="ds-f-tint" />
        <div className="ds-f-scrim" />
      </div>
      <div className="ds-f-body" style={{ justifyContent: "flex-end", paddingBottom: "24cqw" }}>
        <div className="ds-f-kicker">Your top genre</div>
        <div className="ds-f-hero sm" style={{ fontSize: "20cqw", lineHeight: 0.82 }}>
          <span style={{ color: "var(--w-accent)" }}>WORKSHOP</span>
          <br />
          CORE
        </div>
        <p className="ds-f-sub">A genre only you listen to. 6,412 minutes of it, mostly after midnight.</p>
        <div className="ds-meter" style={{ marginTop: "3.4cqw" }} aria-hidden="true">
          <i style={{ width: "81%" }} />
        </div>
        <div className="ds-pill-row">
          <span className="ds-pill alert">0% of listeners agree</span>
        </div>
      </div>
    </Frame>
  );
}

/** 06 — stat reel: the compact multi-metric break. */
export function FrameStatReel({ showSafe }: { showSafe: boolean }) {
  const tiles = [
    { v: 412, s: "All-nighters" },
    { v: 96, s: "CFD crashes" },
    { v: 27, s: "Deadlines at 11:59" },
    { v: 1840, s: "Sponsor emails" },
  ];
  return (
    <Frame caption="Stat reel" meta="compact metrics" number="06" showSafeZones={showSafe}>
      <div className="ds-f-body">
        <div className="ds-f-kicker accent">The year, audited</div>
        <div className="ds-f-label" style={{ fontSize: "8.6cqw", marginTop: "2.6cqw" }}>
          Every number, ranked
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2.6cqw",
            marginTop: "5cqw",
          }}
        >
          {tiles.map((t, i) => (
            <div className="ds-f-tile" key={t.s} style={{ padding: "4.4cqw 3.6cqw" }}>
              <b style={{ fontSize: "9.6cqw" }}>
                <CountUp to={t.v} delay={i * 120} />
              </b>
              <span>{t.s}</span>
            </div>
          ))}
        </div>
        <div className="ds-pill-row" style={{ marginTop: "4cqw" }}>
          <span className="ds-pill info">New this year</span>
          <span className="ds-pill">Tabular numerals</span>
        </div>
      </div>
      <div className="ds-f-foot">
        <div className="ds-actions">
          <button className="ds-btn ds-btn-primary">
            <Icon name="arrow" /> See the full recap
          </button>
        </div>
        <div className="ds-f-hint">Tap to advance · swipe up</div>
      </div>
    </Frame>
  );
}
