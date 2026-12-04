import { useCallback, useEffect, useRef, useState } from "react";
import { buildCards, closing, identityBlock, summaryStats, type Card, type MetricCard } from "../data/recap";
import { Icon, SpotifyGlyph } from "../components/ds/Frames";
import { shareRecap } from "../lib/share";

/* ═══════════════════════════════════════════════════════════════════════════
   THE SHIPPABLE RECAP
   A vertical story player over real team data. Every card is a live 9:16 frame
   built from `data/recap.ts`, advances on a timer, seeks on tap/swipe, and
   exports as a 1080×1920 PNG for social.
   ═══════════════════════════════════════════════════════════════════════════ */

const SLIDE_MS = 8000;

/* ── one animated metric ──────────────────────────────────────────────────── */
function MetricValue({ m }: { m: MetricCard }) {
  return (
    <span className="metric-value">
      {m.text ? (
        <span>{m.text}</span>
      ) : (
        <CountTo to={m.value ?? 0} />
      )}
    </span>
  );
}

function CountTo({ to }: { to: number }) {
  const [v, setV] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setV(to);
      return;
    }
    const t0 = performance.now();
    const dur = 1400;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      setV(to * (1 - Math.pow(1 - t, 4)));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to]);
  return <>{Math.round(v).toLocaleString("en-US")}</>;
}

/* ── the card face, also reused for export ────────────────────────────────── */
function CardFace({ card }: { card: Card }) {
  const tiles = card.metrics.slice(0, 2);
  return (
    <div className="rc-face">
      <div className="rc-art" data-treatment={card.treatment}>
        <img src={card.artwork.src} alt="" aria-hidden="true" style={{ objectPosition: card.artwork.pos ?? "50% 50%" }} />
        <div className="rc-tint" />
        <div className="rc-scrim" />
      </div>

      <div className="rc-body">
        <div className="rc-kicker">{card.kicker}</div>

        <div className={`rc-headline ${card.numeric ? "num" : "sm"}`}>
          {card.numeric || card.headline.length <= 22 ? (
            <span>{card.headline}</span>
          ) : (
            card.headline.split(" ").reduce<string[][]>((lines, word) => {
              const last = lines[lines.length - 1];
              if (last && (last.join(" ") + " " + word).length <= 17) last.push(word);
              else lines.push([word]);
              return lines;
            }, []).slice(0, 3).map((l, n) => <span key={n}>{l.join(" ")}</span>)
          )}
        </div>

        {card.heroLabel && <div className="rc-hero-label">{card.heroLabel}</div>}
        {card.sub && <p className="rc-sub">{card.sub}</p>}

        {card.pills && card.pills.length > 0 && (
          <div className="rc-pills">
            {card.pills.slice(0, 2).map((p, n) => (
              <span key={p} className={`rc-pill ${n === 0 ? "solid" : ""}`}>
                {p}
              </span>
            ))}
          </div>
        )}
      </div>

      {tiles.length > 0 && (
        <div className="rc-foot">
          <div className="rc-tiles">
            {tiles.map((m) => (
              <div className="rc-tile" key={m.label}>
                <b>
                  <MetricValue m={m} />
                  {m.unit && <small>{m.unit}</small>}
                </b>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── the closing summary ──────────────────────────────────────────────────── */
function SummaryFace() {
  const stats = summaryStats().slice(0, 4);
  return (
    <div className="rc-face rc-summary">
      <div className="rc-body" style={{ justifyContent: "center" }}>
        <div className="rc-kicker">{closing.kicker}</div>
        <div className="rc-headline sm" style={{ marginTop: "3cqw" }}>
          {closing.lines.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>

        <div className="rc-summary-grid">
          {stats.map((s) => (
            <div className="rc-tile" key={s.label}>
              <b>
                <CountTo to={s.value} />
                {s.unit && <small>{s.unit}</small>}
              </b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <div className="rc-pills" style={{ marginTop: "5cqw" }}>
          <span className="rc-pill solid">{closing.team}</span>
          <span className="rc-pill">{closing.hashtag}</span>
        </div>
      </div>
      <div className="rc-share-mark" aria-hidden="true">
        <SpotifyGlyph />
        <span>Wrapped {identityBlock.wrappedLabel}</span>
      </div>
    </div>
  );
}

/* ── player ───────────────────────────────────────────────────────────────── */
export function RecapStory() {
  const cards = useRef<Card[]>(buildCards()).current;
  const total = cards.length + 1; // + closing slide
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [shareState, setShareState] = useState<"idle" | "working" | "copied">("idle");
  const [toast, setToast] = useState<string | null>(null);

  const isSummary = i === total - 1;

  /* timer */
  useEffect(() => {
    setProgress(0);
    if (!playing) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / SLIDE_MS);
      setProgress(p);
      if (p >= 1) {
        setI((cur) => (cur + 1 < total ? cur + 1 : cur));
        if (i + 1 >= total) setPlaying(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, playing, total]);

  const next = useCallback(() => setI((c) => Math.min(total - 1, c + 1)), [total]);
  const prev = useCallback(() => setI((c) => Math.max(0, c - 1)), []);

  /* keyboard */
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "p") {
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [next, prev]);

  /* swipe */
  const touch = useRef<{ y: number; t: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    touch.current = { y: e.clientY, t: performance.now() };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const t = touch.current;
    if (!t) return;
    const dy = t.y - e.clientY;
    const dt = performance.now() - t.t;
    touch.current = null;
    if (Math.abs(dy) < 40 && dt < 350) {
      // a tap: advance
      if (!isSummary) next();
      return;
    }
    if (Math.abs(dy) > 40) {
      if (dy > 0) next();
      else prev();
    }
  };

  const card = cards[Math.min(i, cards.length - 1)];

  const onShare = async () => {
    if (isSummary) {
      setShareState("working");
      const res = await shareRecap({
        text: `${identityBlock.team} · Wrapped ${identityBlock.wrappedLabel} — ${identityBlock.hashtag}`,
      });
      setShareState("idle");
      setToast(res === "shared" ? "Shared" : res === "copied" ? "Caption copied" : "Sharing unavailable");
      return;
    }
    setShareState("working");
    const res = await shareRecap({ text: card.shareCaption });
    setShareState("idle");
    setToast(res === "shared" ? "Caption shared" : res === "copied" ? "Caption copied" : "Sharing unavailable");
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (cards.length === 0) {
    return (
      <main className="rc-empty">
        <p>No recap data yet. Fill in the figures in <code>src/data/kratosWrapped.ts</code>.</p>
      </main>
    );
  }

  return (
    <main className="rc-root">
      {/* progress segments */}
      <div className="rc-progress" role="tablist" aria-label="Recap slides">
        {Array.from({ length: total }, (_, n) => (
          <button
            key={n}
            className="rc-seg"
            role="tab"
            aria-selected={n === i}
            aria-label={n === total - 1 ? "Summary" : `Slide ${n + 1}`}
            onClick={() => setI(n)}
          >
            <span>
              <i style={{ transform: `scaleX(${n < i ? 1 : n === i ? progress : 0})` }} />
            </span>
          </button>
        ))}
      </div>

      {/* header */}
      <div className="rc-top">
        <div className="rc-brand">
          <SpotifyGlyph />
          <span>Wrapped {identityBlock.wrappedLabel}</span>
        </div>
        <button className="rc-icon" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"}>
          {playing ? "❙❙" : "▶"}
        </button>
      </div>

      {/* the frame */}
      <div
        className="rc-stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (touch.current = null)}
      >
        <div className="rc-frame" key={i}>
          {isSummary ? <SummaryFace /> : <CardFace card={card} />}
        </div>
      </div>

      {/* controls */}
      <div className="rc-controls">
        {isSummary ? (
          <>
            <button className="rc-btn primary" onClick={onShare} disabled={shareState === "working"}>
              <Icon name="share" /> {shareState === "working" ? "Preparing…" : closing.cta}
            </button>
            <button className="rc-btn ghost" onClick={() => { setI(0); setPlaying(true); }}>
              Replay
            </button>
          </>
        ) : (
          <>
            <button className="rc-btn primary" onClick={onShare} disabled={shareState === "working"}>
              <Icon name="share" /> {shareState === "working" ? "Preparing…" : "Share this stat"}
            </button>
            <a
              className="rc-btn ghost"
              href={`/api/card?i=${i}`}
              download={`kratos-wrapped-${card.id}.png`}
              aria-label="Download this card as an image"
            >
              <Icon name="download" />
            </a>
          </>
        )}
      </div>

      <div className="rc-hint">{isSummary ? "Swipe to review" : "Tap to advance · swipe to move"}</div>

      {toast && <div className="rc-toast">{toast}</div>}
    </main>
  );
}

export default RecapStory;
