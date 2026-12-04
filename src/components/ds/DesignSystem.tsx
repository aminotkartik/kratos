import { useState } from "react";
import { photos } from "../../data/assets";
import { buildCards } from "../../data/recap";
import {
  CountUp,
  Frame,
  FrameShareCard,
  Icon,
  ReplayCounter,
  SpotifyGlyph,
} from "./Frames";

/* ───────────────────────── token data ───────────────────────── */

type Swatch = { hex: string; role: string; name: string; token: string; ink: string };

const surfaces: Swatch[] = [
  { hex: "#121212", role: "Primary canvas", name: "Near Black", token: "--w-canvas", ink: "#b3b3b3" },
  { hex: "#181818", role: "Elevated surface", name: "Surface Dark", token: "--w-surface", ink: "#b3b3b3" },
  { hex: "#1f1f1f", role: "Secondary surface", name: "Mid Dark", token: "--w-surface-2", ink: "#b3b3b3" },
];

const brandColors: Swatch[] = [
  { hex: "#1ed760", role: "Brand accent", name: "Spotify Green", token: "--w-accent", ink: "#07240f" },
  { hex: "#ffffff", role: "Primary text", name: "Crisp White", token: "--w-text", ink: "#121212" },
  { hex: "#b3b3b3", role: "Secondary text", name: "Silver Gray", token: "--w-text-2", ink: "#121212" },
];

const statusColors: Swatch[] = [
  { hex: "#f3727f", role: "Status — alert", name: "Negative Rose", token: "--w-alert", ink: "#2a0a0d" },
  { hex: "#ffa42b", role: "Status — warm", name: "Warning Amber", token: "--w-warm", ink: "#2a1a02" },
  { hex: "#539df5", role: "Status — info", name: "Announcement Blue", token: "--w-info", ink: "#04182e" },
];

const typeSpecimens = [
  { label: "stat-hero", detail: "Archivo 900 · width 88% · 15vw cap", cls: "ds-sp-hero" },
  { label: "display", detail: "Archivo 900 · width 90% · tracking -0.035em", cls: "ds-sp-display" },
  { label: "title", detail: "Archivo 800 · width 94%", cls: "ds-sp-title" },
  { label: "body", detail: "Instrument Sans 400 · 16px", cls: "ds-sp-body" },
  { label: "caption", detail: "Instrument Sans 500 · silver gray", cls: "ds-sp-caption" },
  { label: "eyebrow", detail: "Instrument Sans 700 · uppercase · 0.14em", cls: "ds-sp-eyebrow" },
  { label: "metric", detail: "Archivo 900 · tabular numerals", cls: "ds-sp-num" },
];

const spacing = [
  { name: "gutter", value: 24, px: "24px" },
  { name: "gap", value: 16, px: "16px" },
  { name: "safe-top", value: 96, px: "96px" },
  { name: "safe-bottom", value: 132, px: "132px" },
];

const radii = [
  { label: "sm · 8", v: "8px" },
  { label: "md · 14", v: "14px" },
  { label: "lg · 22", v: "22px" },
  { label: "pill", v: "999px" },
];

const principles = [
  {
    n: "01",
    t: "One anchor per slide",
    d: "Every frame leads with a single hero metric or visual. Everything below it is support, never competition.",
  },
  {
    n: "02",
    t: "Art carries the colour",
    d: "Album art and artist photos stay the boldest element. Graphic overlays only ever sit behind text that keeps AA contrast.",
  },
  {
    n: "03",
    t: "Numbers never shift",
    d: "Counters use tabular numerals and a fixed lane, so animated values settle without nudging the layout sideways.",
  },
  {
    n: "04",
    t: "Screenshot-ready",
    d: "Each recap card reads cleanly as a static image on a feed. No app chrome, no live state, no awkward crops.",
  },
  {
    n: "05",
    t: "Safe zones are law",
    d: "Headlines, artwork and controls stay inside the dashed frame — clear of the top progress bar and the bottom share rail.",
  },
  {
    n: "06",
    t: "Contrast over overlay",
    d: "Tritone and duotone treatments darken a full stop before text lands. Secondary copy never drops below 4.5:1.",
  },
];

/* ───────────────────────── page ───────────────────────── */

export function DesignSystem() {
  const [safeZones, setSafeZones] = useState(false);

  return (
    <div className="ds-root">
      <nav className="ds-nav">
        <div className="ds-nav-in">
          <div className="ds-brand">
            <span className="ds-dot" />
            Wrapped 2026 <span>/ design system</span>
          </div>
          <div className="ds-nav-links">
            <a href="#foundations">Foundations</a>
            <a href="#colour">Colour</a>
            <a href="#type">Type</a>
            <a href="#frames">Story frames</a>
            <a href="#components">Components</a>
            <a href="#imagery">Imagery</a>
            <a href="#motion">Motion</a>
            <a href="#" className="ds-nav-story" onClick={(e) => { e.preventDefault(); window.location.hash = ""; window.location.reload(); }}>Open the recap ↗</a>
            <a href="#film">Cinematic cut</a>
          </div>
        </div>
      </nav>

      <div className="ds-wrap">
        {/* ── hero ─────────────────────────────────────────────────────── */}
        <header className="ds-hero">
          <div>
            <span className="ds-eyebrow">UI design system · v1.0</span>
            <h1 className="ds-h1">
              Spotify
              <br />
              Wrapped <em>2026</em>
            </h1>
            <p className="ds-lede">
              A mobile-first story system for the year-end recap: vertical 9:16 slides, interactive stat
              cards and share-ready frames. Dark canvas, bold display metrics, album art doing the talking.
            </p>
            <div className="ds-hero-meta">
              <span className="ds-pill-lg solid">1080 × 1920</span>
              <span className="ds-pill-lg">9:16 story</span>
              <span className="ds-pill-lg">Tabular numerals</span>
              <span className="ds-pill-lg">AA contrast</span>
            </div>
          </div>

          <Frame caption="Cover frame" meta="the opening moment" number="00">
            <div className="ds-f-art ds-f-art-duo">
              <img src={photos.stage.src} alt="" aria-hidden="true" style={{ objectPosition: "50% 25%" }} />
              <div className="ds-f-tint" />
              <div className="ds-f-scrim" />
            </div>
            <div className="ds-f-body" style={{ justifyContent: "center" }}>
              <div className="ds-f-kicker accent">Your 2026 in review</div>
              <div className="ds-f-hero" style={{ fontSize: "21cqw" }}>
                WRAPPED
              </div>
              <p className="ds-f-sub" style={{ marginTop: "3cqw" }}>
                Every minute, every repeat, every 2 AM session — assembled into one story.
              </p>
              <div className="ds-pill-row">
                <span className="ds-pill">
                  <SpotifyGlyph className="" /> 2026
                </span>
              </div>
            </div>
            <div className="ds-f-foot">
              <div className="ds-actions">
                <button className="ds-btn ds-btn-primary">
                  <Icon name="play" /> Start the story
                </button>
                <button className="ds-btn ds-btn-ghost" aria-label="Share">
                  <Icon name="share" />
                </button>
              </div>
              <div className="ds-f-hint">Tap anywhere to begin</div>
            </div>
          </Frame>
        </header>

        {/* ── foundations ──────────────────────────────────────────────── */}
        <section className="ds-sec" id="foundations">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">01 — Foundations</span>
              <h2 className="ds-h2">Layout &amp; structure</h2>
            </div>
            <p className="ds-note">
              A fixed 9:16 stage with three horizontal bands: progress, content, controls. Interior sizing is
              container-relative, so a card looks identical at 1080px wide or 320px wide.
            </p>
          </div>

          <div className="ds-spec">
            <span className="ds-spec-key">Stage</span>
            <span className="ds-spec-val">
              <b>1080 × 1920</b> master artboard, exported at 9:16. Frames render fluidly with
              <b> container-type: inline-size</b>; every interior value is in <b>cqw</b>.
            </span>
          </div>
          <div className="ds-spec">
            <span className="ds-spec-key">Safe zones</span>
            <span className="ds-spec-val">
              Top <b>96px</b> reserved for the segment progress bar and wordmark. Bottom <b>132px</b> reserved
              for the share rail and swipe hint. Side gutters <b>28px</b>.
            </span>
          </div>
          <div className="ds-spec">
            <span className="ds-spec-key">Card hierarchy</span>
            <span className="ds-spec-val">
              Hero metric or visual anchor → one concise supporting line → a single share / detail trigger.
              Never two competing anchors.
            </span>
          </div>
          <div className="ds-spec">
            <span className="ds-spec-key">Density</span>
            <span className="ds-spec-val">
              One stat per slide on hero frames. Compact reels may carry four tiles, but the first tile always
              gets the accent.
            </span>
          </div>

          <div className="ds-split">
            <div>
              <div className="ds-spec-key" style={{ marginBottom: 14 }}>
                Spacing scale
              </div>
              <div className="ds-bars">
                {spacing.map((s) => (
                  <div className="ds-bar-item" key={s.name}>
                    <div className="ds-bar-fill" style={{ height: Math.max(10, s.value * 0.9) }} />
                    <span>{s.name}</span>
                    <span style={{ color: "#4f4f4f" }}>{s.px}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="ds-spec-key" style={{ marginBottom: 14 }}>
                Corner radii
              </div>
              <div className="ds-radii">
                {radii.map((r) => (
                  <div className="ds-radius" key={r.label} style={{ borderRadius: r.v }}>
                    {r.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── colour ───────────────────────────────────────────────────── */}
        <section className="ds-sec" id="colour">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">02 — Colour</span>
              <h2 className="ds-h2">Tokens</h2>
            </div>
            <p className="ds-note">
              Three dark surfaces, one green accent, two text weights and three status hues. Nothing else is
              allowed to introduce colour — the artwork covers that job.
            </p>
          </div>

          {[
            { title: "Surfaces", data: surfaces },
            { title: "Brand & text", data: brandColors },
            { title: "Status", data: statusColors },
          ].map((group) => (
            <div key={group.title} style={{ marginBottom: 26 }}>
              <div className="ds-count" style={{ marginBottom: 10 }}>
                {group.title.toUpperCase()}
              </div>
              <div className="ds-swatches">
                {group.data.map((c) => (
                  <div className="ds-swatch" key={c.token}>
                    <div
                      className="ds-swatch-chip"
                      style={{ background: c.hex, color: c.ink, borderBottom: "1px solid #262626" }}
                    >
                      {c.hex.toUpperCase()}
                    </div>
                    <div className="ds-swatch-body">
                      <div className="ds-swatch-role">{c.role}</div>
                      <div className="ds-swatch-name">{c.name}</div>
                      <div className="ds-swatch-token">{c.token}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="ds-spec">
            <span className="ds-spec-key">Usage ratio</span>
            <span className="ds-spec-val">
              Aim for <b>80% dark surface</b>, <b>15% artwork</b>, <b>5% accent</b>. Green is a spotlight, not a
              background — one accent moment per frame.
            </span>
          </div>
          <div className="ds-spec">
            <span className="ds-spec-key">On green</span>
            <span className="ds-spec-val">
              Text on a green fill uses the deep ink token <b>#07240f</b>, never pure black or white — it keeps
              the pill crisp at small sizes.
            </span>
          </div>
        </section>

        {/* ── typography ───────────────────────────────────────────────── */}
        <section className="ds-sec" id="type">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">03 — Typography</span>
              <h2 className="ds-h2">Two families, one voice</h2>
            </div>
            <p className="ds-note">
              Archivo, pushed to its narrow end, gives display metrics that condensed, headline-crushing weight.
              Instrument Sans handles every label, caption and footnote.
            </p>
          </div>

          {typeSpecimens.map((t) => (
            <div className="ds-type-row" key={t.label}>
              <div className="ds-type-label">
                <b>{t.label}</b>
                {t.detail}
              </div>
              <div className={`ds-specimen ${t.cls}`}>
                {t.label === "stat-hero" && <CountUp to={128406} />}
                {t.label === "display" && "Your year, ranked"}
                {t.label === "title" && "Minutes listened"}
                {t.label === "body" &&
                  "You played 6,204 tracks and skipped almost none of them. The carousel never stood a chance."}
                {t.label === "caption" && "Compared with 2025 · 18% more minutes"}
                {t.label === "eyebrow" && "Your top artist"}
                {t.label === "metric" && "21,884"}
              </div>
            </div>
          ))}

          <div className="ds-spec" style={{ marginTop: 8 }}>
            <span className="ds-spec-key">Rule</span>
            <span className="ds-spec-val">
              <b>font-variant-numeric: tabular-nums</b> is mandatory on every counter, timer and rank badge.
              Letter-spacing tightens as size grows: <b>−0.045em</b> at hero, <b>−0.02em</b> at title.
            </span>
          </div>
        </section>

        {/* ── story frames ─────────────────────────────────────────────── */}
        <section className="ds-sec" id="frames">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">04 — Story frames</span>
              <h2 className="ds-h2">The recap, shipped</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
              <p className="ds-note" style={{ textAlign: "right" }}>
                Live cards from the shipping deck — identical to what the app renders and exports.
              </p>
              <div className="ds-safe-switch" role="group" aria-label="Safe zone overlay">
                <button data-on={String(!safeZones)} onClick={() => setSafeZones(false)}>
                  Clean
                </button>
                <button data-on={String(safeZones)} onClick={() => setSafeZones(true)}>
                  Safe zones
                </button>
              </div>
            </div>
          </div>

          <div className="ds-frames">
            {buildCards()
              .slice(0, 6)
              .map((card, n) => (
                <div className="ds-frame-shell" key={card.id}>
                  <div className="ds-frame">
                    <div className="rc-face">
                      <div className="rc-art" data-treatment={card.treatment}>
                        <img src={card.artwork.src} alt="" aria-hidden="true" style={{ objectPosition: card.artwork.pos ?? "50% 50%" }} />
                        <div className="rc-tint" />
                        <div className="rc-scrim" />
                      </div>
                      <div className="rc-body">
                        <div className="rc-kicker">{card.kicker}</div>
                        <div className={`rc-headline ${card.numeric ? "num" : "sm"}`}>
                          {(card.headline.length <= 22 ? [card.headline] : card.headline.split(" ").reduce<string[][]>((lines, word) => {
                            const lastArr = lines[lines.length - 1];
                            if (lastArr && (lastArr.join(" ") + " " + word).length <= 17) lastArr.push(word);
                            else lines.push([word]);
                            return lines;
                          }, []).slice(0, 4)).map((l, k) => <span key={k}>{l}</span>)}
                        </div>
                        {card.heroLabel && <div className="rc-hero-label">{card.heroLabel}</div>}
                        {card.sub && <p className="rc-sub">{card.sub}</p>}
                        {card.pills && (
                          <div className="rc-pills">
                            {card.pills.slice(0, 2).map((pl, k) => (
                              <span key={pl} className={`rc-pill ${k === 0 ? "solid" : ""}`}>{pl}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      {safeZones && (
                        <div className="ds-safe" aria-hidden="true">
                          <div className="ds-safe-top-zone" />
                          <div className="ds-safe-bot-zone" />
                          <div className="ds-safe-tag">SAFE ZONE</div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="ds-frame-cap">
                    <b>{card.kicker}</b>
                    <span className="ds-frame-num">{String(n + 1).padStart(2, "0")}</span>
                  </div>
                </div>
              ))}
          </div>

          <div className="ds-spec" style={{ marginTop: 24 }}>
            <span className="ds-spec-key">One source</span>
            <span className="ds-spec-val">
              These frames are the <b>shipped cards</b>, not mockups. They render from
              <b> src/data/recap.ts</b>, which derives every card from the team figures in
              <b> kratosWrapped.ts</b>. Cards without real data never appear.
            </span>
          </div>
          <div className="ds-frames" style={{ marginTop: 26, gridTemplateColumns: "repeat(3, minmax(0,1fr))" }}>
            <FrameShareCard showSafe={false} />
          </div>

          <div className="ds-spec">
            <span className="ds-spec-key">Export</span>
            <span className="ds-spec-val">
              The same card is rasterised server-side to a <b>1080 × 1920 PNG</b> at
              <b> /api/card?id=…</b>. That is what the Download button saves and what
              social previews consume.
            </span>
          </div>
        </section>

        {/* ── components ───────────────────────────────────────────────── */}
        <section className="ds-sec" id="components">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">05 — Components</span>
              <h2 className="ds-h2">The working kit</h2>
            </div>
            <p className="ds-note">
              Stat cards, pills, progress meters, buttons and segmented control. Each one is exercised in the
              frames above.
            </p>
          </div>

          <div className="ds-card-grid">
            <div className="ds-card">
              <div className="ds-card-h">
                <span className="ds-card-t">Hero stat</span>
                <span className="ds-tag">anchor</span>
              </div>
              <div className="ds-demo">
                <div className="ds-stat">
                  <div className="ds-stat-num">
                    <CountUp to={128406} />
                    <small>MIN</small>
                  </div>
                  <div className="ds-stat-lbl">Minutes listened</div>
                  <div className="ds-stat-sub">Top 1% of listeners worldwide</div>
                </div>
              </div>
              <p className="ds-card-d">Full-bleed frame. 26cqw display size, accent eyebrow above, one supporting line below.</p>
            </div>

            <div className="ds-card">
              <div className="ds-card-h">
                <span className="ds-card-t">Stat tile</span>
                <span className="ds-tag">reel</span>
              </div>
              <div className="ds-demo">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[
                    { v: 412, l: "All-nighters" },
                    { v: 96, l: "CFD crashes" },
                  ].map((t) => (
                    <div key={t.l} style={{ background: "var(--w-surface)", border: "1px solid #242424", borderRadius: 12, padding: "14px 14px 12px" }}>
                      <div className="ds-sp-num" style={{ fontSize: 32 }}>
                        <CountUp to={t.v} />
                      </div>
                      <div className="ds-stat-lbl" style={{ fontSize: 9.5, marginTop: 4 }}>
                        {t.l}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="ds-card-d">Secondary surface, hairline border. Used in pairs or fours under a headline.</p>
            </div>

            <div className="ds-card">
              <div className="ds-card-h">
                <span className="ds-card-t">Pills &amp; badges</span>
                <span className="ds-tag">status</span>
              </div>
              <div className="ds-demo">
                <div className="ds-inline-pills">
                  <span className="ds-pill-lg solid">Top 1%</span>
                  <span className="ds-pill-lg">Neutral</span>
                  <span className="ds-pill-lg warm">New</span>
                  <span className="ds-pill-lg alert">Streak lost</span>
                  <span className="ds-pill-lg info">Genre</span>
                </div>
              </div>
              <p className="ds-card-d">Status pills use a 14% tinted fill with a 40% border of the same hue. No solid status fills.</p>
            </div>

            <div className="ds-card">
              <div className="ds-card-h">
                <span className="ds-card-t">Buttons</span>
                <span className="ds-tag">action</span>
              </div>
              <div className="ds-demo">
                <div className="ds-btns">
                  <button className="ds-btn-lg">
                    <Icon name="share" className="" /> Share
                  </button>
                  <button className="ds-btn-lg ghost">See recap</button>
                </div>
              </div>
              <p className="ds-card-d">One primary per screen. 44px minimum touch target, fully rounded, no shadow.</p>
            </div>

            <div className="ds-card">
              <div className="ds-card-h">
                <span className="ds-card-t">Story progress</span>
                <span className="ds-tag">navigation</span>
              </div>
              <div className="ds-demo">
                <div className="ds-segbar" aria-hidden="true">
                  <i className="on" />
                  <i className="half" />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ds-stat-lbl" style={{ fontSize: 10 }}>
                  2 of 5 · auto-advance 8s
                </div>
              </div>
              <p className="ds-card-d">Segmented bar, 3px tall. Completed segments solid white, current segment fills live.</p>
            </div>

            <div className="ds-card">
              <div className="ds-card-h">
                <span className="ds-card-t">Meter</span>
                <span className="ds-tag">progress</span>
              </div>
              <div className="ds-demo">
                <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,.16)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: "81%", borderRadius: 99, background: "var(--w-accent)" }} />
                </div>
                <div className="ds-stat-lbl" style={{ fontSize: 10 }}>
                  81% of your minutes
                </div>
              </div>
              <p className="ds-card-d">Accent fill on a 16% white track. Always paired with a label, never a bare bar.</p>
            </div>
          </div>
        </section>

        {/* ── imagery ──────────────────────────────────────────────────── */}
        <section className="ds-sec" id="imagery">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">06 — Imagery</span>
              <h2 className="ds-h2">Artwork treatments</h2>
            </div>
            <p className="ds-note">
              Album art stays in full colour. For artist photos and hero backgrounds, push toward a tritone or
              duotone — then inspect the text layer on top before shipping.
            </p>
          </div>

          <div className="ds-treat-grid">
            <div className="ds-treat ds-treat-none">
              <img src={photos.car2023.src} alt="Untreated artwork" />
              <span className="ds-treat-cap">Original · full colour</span>
            </div>
            <div className="ds-treat ds-treat-grayscale">
              <img src={photos.car2023.src} alt="Grayscale artwork" />
              <span className="ds-treat-cap">Grayscale · base</span>
            </div>
            <div className="ds-treat ds-treat-tritone">
              <img src={photos.car2023.src} alt="Tritone artwork" />
              <span className="ds-treat-cap">Tritone · green → blue</span>
            </div>
            <div className="ds-treat ds-treat-duotone">
              <img src={photos.car2023.src} alt="Duotone artwork" />
              <span className="ds-treat-cap">Duotone · brand green</span>
            </div>
          </div>

          <div className="ds-spec" style={{ marginTop: 18 }}>
            <span className="ds-spec-key">Recipe</span>
            <span className="ds-spec-val">
              <b>grayscale(1) contrast(1.22) brightness(0.62)</b> over the source, then a screen-blend green→blue
              gradient at 34% and a 180° scrim. Text lands on the scrim, never on raw pixels.
            </span>
          </div>
        </section>

        {/* ── motion ───────────────────────────────────────────────────── */}
        <section className="ds-sec" id="motion">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">07 — Motion</span>
              <h2 className="ds-h2">Counters &amp; transitions</h2>
            </div>
            <p className="ds-note">
              Numbers count up over 1.5s on a quart-out curve. Slides enter over 0.62s and exit over 0.46s,
              both on the story easing curve.
            </p>
          </div>

          <div className="ds-motion">
            <ReplayCounter to={128406} label="Hero count · 1.5s" note="cubic-bezier(0.16,1,0.3,1) · quart out" />
            <ReplayCounter to={412} label="Tile count · 1.5s" note="stagger 120ms per tile" duration={1500} />
            <div className="ds-motion-cell">
              <div className="ds-motion-num" style={{ fontSize: 26 }}>
                0.62s / 0.46s
              </div>
              <div className="ds-motion-lbl">Slide enter · exit</div>
              <div className="ds-motion-note">cubic-bezier(0.65,0,0.35,1) · story</div>
            </div>
          </div>

          <div className="ds-spec" style={{ marginTop: 22 }}>
            <span className="ds-spec-key">Reduced motion</span>
            <span className="ds-spec-val">
              Every counter jumps straight to its final value and transitions collapse to near-zero. The story
              stays fully navigable — motion is never load-bearing.
            </span>
          </div>
          <div className="ds-spec">
            <span className="ds-spec-key">Performance</span>
            <span className="ds-spec-val">
              Only <b>transform</b> and <b>opacity</b> animate. Blur and filter effects are pre-baked into the
              image treatment instead of being animated per frame.
            </span>
          </div>
        </section>

        {/* ── principles ───────────────────────────────────────────────── */}
        <section className="ds-sec">
          <div className="ds-sec-head">
            <div>
              <span className="ds-eyebrow">08 — Principles</span>
              <h2 className="ds-h2">Rules of the road</h2>
            </div>
          </div>
          <div className="ds-principles">
            {principles.map((p) => (
              <div className="ds-principle" key={p.n}>
                <span className="ds-principle-n">{p.n}</span>
                <b>{p.t}</b>
                <p>{p.d}</p>
              </div>
            ))}
          </div>

          <div className="ds-foot">
            <span>Spotify Wrapped 2026 · UI design system</span>
            <span>Built on the Kratos Wrapped runtime · tokens in wrapped-system.css</span>
          </div>
        </section>
      </div>
    </div>
  );
}
