import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildCards, closing, identityBlock, type Card } from "../data/recap";
import { Aurora, palettes, type Palette } from "../components/reel/Aurora";
import { shareRecap, shareCardFile } from "../lib/share";

/* ═══════════════════════════════════════════════════════════════════════════
   THE RECAP REEL
   Fullscreen, continuous, vertical. Each slide is one thought over a moving
   colour field — no cards, no chrome, nothing that would show up in a screen
   recording. Built to be presented as a reel and exported as images.

   Slide anatomy (from the reference):
     · optional context chip at the top ("The Night We Met · Lord Huron")
     · optional quiet lead-in word ("Bravo")
     · the statement, in heavy lower-case display type
     · optional metric, counting up
     · optional spell-out line ("minutes listened")
     · Share this story pill + a Next affordance bottom-left
   ═══════════════════════════════════════════════════════════════════════════ */

type Slide =
  | { kind: "intro"; headline: string; sub?: string; palette: Palette }
  | {
      kind: "beat";
      chip?: string;
      lead?: string;
      headline: string;
      metric?: number;
      metricText?: string;
      metricLabel?: string;
      sub?: string;
      palette: Palette;
      card?: Card;
    }
  | { kind: "outro"; headline: string; sub?: string; palette: Palette };

const SLIDE_MS = 7000;

/** the chip reads like a now-playing line, not a shouting label */
const pillFrom = (card: Card) =>
  card.id === "champions" ? "Formula Bharat 2025 · Champions" : card.kicker.replace(/(^|\s)([a-z])/g, (_m, p, c) => p + c.toUpperCase());

/* one statement, sized so it never leaves the safe area */
function Statement({ text }: { text: string }) {
  const words = text.split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  // long single words shrink the whole block rather than overflowing
  const size = longest > 11 ? "rl-display long" : words.length > 6 ? "rl-display tight" : "rl-display";
  return (
    <h2 className={size}>
      {words.map((w, i) => (
        <span key={i} className="rl-word" style={{ ["--i" as string]: i }}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </h2>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(to);
      return;
    }
    const t0 = performance.now();
    const dur = 1500;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      setV(to * (1 - Math.pow(1 - t, 3.2)));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to]);
  return <span className="rl-num">{Math.round(v).toLocaleString("en-US")}</span>;
}

export function RecapReel() {
  const cards = useRef<Card[]>(buildCards()).current;

  /* ── build the slide list from the data ── */
  const slides = useMemo<Slide[]>(() => {
    const order: Palette[] = [
      palettes.emerald,
      palettes.ember,
      palettes.cobalt,
      palettes.rose,
      palettes.violet,
      palettes.emerald,
      palettes.cobalt,
      palettes.rose,
      palettes.ember,
      palettes.violet,
      palettes.emerald,
    ];

    const out: Slide[] = [
      {
        kind: "intro",
        headline: "Your year, but louder.",
        sub: "Let's find out.",
        palette: palettes.violet,
      },
    ];

    cards.forEach((card, i) => {
      const palette = order[i % order.length];
      const primary = card.metrics[0];
      const heroMetric = card.numeric ? Number(card.headline.replace(/,/g, "")) : primary?.value;
      out.push({
        kind: "beat",
        chip: pillFrom(card),
        lead: card.numeric ? undefined : card.kicker,
        headline: card.numeric ? card.headline : card.headline,
        metric: Number.isFinite(heroMetric) ? heroMetric : undefined,
        metricLabel: card.numeric ? card.heroLabel : primary?.label,
        sub: card.numeric ? undefined : card.sub,
        palette,
        card,
      });
    });

    out.push({
      kind: "outro",
      headline: closing.lines.join(" "),
      sub: `${identityBlock.team} · ${identityBlock.hashtag}`,
      palette: palettes.emerald,
    });

    return out;
  }, [cards]);

  const total = slides.length;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const slide = slides[Math.min(i, total - 1)];

  /* ── auto-advance ── */
  useEffect(() => {
    setProgress(0);
    if (!playing) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / SLIDE_MS);
      setProgress(p);
      if (p >= 1) {
        if (i + 1 < total) setI(i + 1);
        else setPlaying(false);
      } else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, playing, total]);

  const next = useCallback(() => setI((c) => Math.min(total - 1, c + 1)), [total]);
  const prev = useCallback(() => setI((c) => Math.max(0, c - 1)), []);

  /* ── keyboard ── */
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", " "].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key.toLowerCase() === "p") setPlaying((p) => !p);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [next, prev]);

  /* ── swipe + tap ── */
  const touch = useRef<{ y: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    touch.current = { y: e.clientY, t: performance.now() };
  };
  const onUp = (e: React.PointerEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dy = t.y - e.clientY;
    if (Math.abs(dy) > 42) {
      if (dy > 0) next();
      else prev();
    }
  };

  /* ── share ── */
  const onShare = async () => {
    setBusy(true);
    const card = slide.kind === "beat" ? slide.card : undefined;
    const cardIdx = card ? cards.findIndex((c) => c.id === card.id) : -1;
    const res =
      card && cardIdx >= 0
        ? await shareCardFile(`/api/card?i=${cardIdx}`, card.shareCaption, `kratos-wrapped-${card.id}.png`)
        : await shareRecap({ text: `${identityBlock.team} · Wrapped ${identityBlock.wrappedLabel} — ${identityBlock.hashtag}` });
    setBusy(false);
    setToast(
      res === "shared"
        ? "Shared"
        : res === "downloaded"
          ? "Image saved · caption copied"
          : res === "copied"
            ? "Caption copied"
            : "Sharing not supported",
    );
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (cards.length === 0) {
    return (
      <main className="rl-empty">
        <p>No recap data yet. Fill in the figures in <code>src/data/kratosWrapped.ts</code>.</p>
      </main>
    );
  }

  return (
    <main
      className="rl-root"
      data-palette={slide.palette.ink}
      style={{ ["--ink" as string]: slide.palette.ink }}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={() => (touch.current = null)}
    >
      {/* the colour field is one continuous element; only its palette changes */}
      <Aurora palette={slide.palette} seed={i} />

      {/* progress: hairline segments, invisible until you look for them */}
      <div className="rl-progress" aria-hidden="true">
        {Array.from({ length: total }, (_, n) => (
          <span key={n} className="rl-seg">
            <i style={{ transform: `scaleX(${n < i ? 1 : n === i ? progress : 0})` }} />
          </span>
        ))}
      </div>

      {/* top row */}
      <header className="rl-top">
        <button className="rl-round" onClick={() => (window.location.hash = "#system")} aria-label="Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
          </svg>
        </button>

        {slide.kind === "beat" && slide.card ? (
          <div className="rl-chip">{slide.card.kicker}</div>
        ) : (
          <div className="rl-chip muted">Wrapped {identityBlock.wrappedLabel}</div>
        )}

        <button className="rl-round" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"}>
          <svg viewBox="0 0 24 24" fill="currentColor">
            {playing ? <path d="M8 5h3v14H8zM13 5h3v14h-3z" /> : <path d="M8 5.5v13l11-6.5-11-6.5Z" />}
          </svg>
        </button>
      </header>

      {/* the slide body */}
      <section className="rl-body" key={i}>
        {slide.kind === "intro" && (
          <div className="rl-stack">
            <Statement text={slide.headline} />
            {slide.sub && <p className="rl-sub">{slide.sub}</p>}
          </div>
        )}

        {slide.kind === "beat" && (
          <div className="rl-stack">
            {slide.lead && <p className="rl-lead">{slide.lead}</p>}
            <Statement text={slide.headline} />
            {slide.metric !== undefined && (
              <div className="rl-metric">
                <CountUp to={slide.metric} />
              </div>
            )}
            {slide.metricLabel && <p className="rl-label">{slide.metricLabel}</p>}
            {slide.sub && <p className="rl-sub">{slide.sub}</p>}
          </div>
        )}

        {slide.kind === "outro" && (
          <div className="rl-stack">
            <Statement text={slide.headline} />
            {slide.sub && <p className="rl-sub">{slide.sub}</p>}
          </div>
        )}
      </section>

      {/* bottom row */}
      <footer className="rl-foot">
        <button className="rl-next" onClick={next} aria-label="Next">
          <span>Next</span>
          <i>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14m0 0 6-6m-6 6-6-6" />
            </svg>
          </i>
        </button>

        <button className="rl-share" onClick={onShare} disabled={busy}>
          {busy ? "Preparing…" : "Share this story"}
        </button>

        <button className="rl-sound" onClick={() => setPlaying((p) => !p)} aria-label="Toggle sound">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9v6h4l5 4V5L8 9H4Z" />
            {playing ? <path d="M17 8.5a5 5 0 0 1 0 7" /> : <path d="M17 9l4 6m0-6-4 6" />}
          </svg>
        </button>
      </footer>

      {toast && <div className="rl-toast">{toast}</div>}
    </main>
  );
}

export default RecapReel;
