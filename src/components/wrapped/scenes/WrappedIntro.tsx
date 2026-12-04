import { brand, photos } from "../../../data/assets";
import { intro } from "../../../data/kratosWrapped";
import { useTimeline } from "../../../hooks/useChapterTimeline";
import { Kinetic, Photo, Sparks, Tachometer } from "../primitives";

/** SCENE 01 — THE IGNITION */
export function WrappedIntro() {
  const rpm = useTimeline([
    { at: 0, value: 0 },
    { at: 0.5, value: 0 },
    { at: 2.9, value: 0.93, ease: "inOutCubic" },
    { at: 3.25, value: 0.78, ease: "outCubic" },
    { at: 3.7, value: 0.97, ease: "outCubic" },
    { at: 4.4, value: 0.9, ease: "inOutCubic" },
    { at: 6, value: 0.94, ease: "inOutCubic" },
  ]);

  return (
    <section className="scene intro">
      <div className="bp-grid intro-grid" />
      <div className="intro-car-wrap">
        <Photo photo={photos.carE01} grade="sil" move="in" dur={8} />
      </div>
      <div className="intro-ghost" aria-hidden="true">
        25–26
      </div>
      <Sparks count={26} seed={4} color="#00D5E9" className="intro-sparks" />
      <div className="intro-scan" />
      <div className="intro-flash" />

      <img src={brand.logoWhite} alt="Kratos Racing logo" className="intro-logo" draggable={false} />

      <div className="intro-left">
        <div className="beat intro-hook-wrap" style={{ ["--s" as string]: 1.0, ["--d" as string]: 2.1 }}>
          <div className="mono-kicker">// IGNITION SEQUENCE · HV ARMED</div>
          <Kinetic text={intro.hook} variant="type" delay={1.15} stagger={0.032} className="intro-hook" />
        </div>

        <div className="beat-hold intro-title-wrap" style={{ ["--s" as string]: 3.1 }}>
          <Kinetic text={intro.title[0]} variant="slam" delay={3.15} stagger={0.045} className="t-mega" as="h1" />
          <Kinetic text={intro.title[1]} variant="slam" delay={3.35} stagger={0.045} className="t-mega t-outline" as="h2" />
          <Kinetic text={intro.sub} variant="slide" delay={3.95} stagger={0.02} className="t-sub" as="p" />
          <p className="intro-tag" style={{ ["--d" as string]: "4.6s" }}>
            {intro.tagline}
          </p>
        </div>
      </div>

      <div className="intro-tacho">
        <Tachometer value={rpm} />
      </div>

      <div className="intro-sys mono" aria-hidden="true">
        <span>MOTOR ▸ OK</span>
        <span>INVERTER ▸ OK</span>
        <span>BMS ▸ OK</span>
        <span>SLEEP ▸ NOT FOUND</span>
      </div>
    </section>
  );
}
