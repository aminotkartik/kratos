import { useEffect, useState } from "react";
import { brand, photos } from "../../data/assets";
import { intro } from "../../data/kratosWrapped";
import { Photo, Tachometer } from "./primitives";

/** Pre-roll: the dark pit-lane before ignition. Holds until the user clicks START (also unlocks audio). */
export function WrappedStandby({ ready, progress, onStart }: { ready: boolean; progress: number; onStart: () => void }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      setT((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const value = ready ? 0.035 + 0.012 * Math.sin(t * 8) : progress * 0.55;

  return (
    <section className="standby" aria-label="Kratos Racing Wrapped — standby">
      <div className="sb-car">
        <Photo photo={photos.carE01} grade="sil" move="in" dur={20} />
      </div>
      <img src={brand.logoWhite} alt="Kratos Racing" className="sb-logo" draggable={false} />

      <div className="sb-kicker">Season 2025–26 · Team Kratos Racing Electric · PCCOE Pune</div>

      <div className="sb-copy">
                <h1 className="t-mega sb-title">
          <span>KRATOS</span>
          <span className="t-outline-solid">RACING</span>
        </h1>
        <p className="t-sub">{intro.sub}</p>
        <p className="intro-tag static">{intro.tagline}</p>

        <button type="button" className="cta" disabled={!ready} onClick={onStart} aria-label="Start Wrapped">
          <span className="cta-in">
            <b>Start wrapped</b>
            <em>{intro.cta} →</em>
          </span>
        </button>

        <div className="sb-load" aria-live="polite">
          <div className="sb-bar">
            <i style={{ transform: `scaleX(${ready ? 1 : progress})` }} />
          </div>
          <span>{ready ? "Ready · click or press space · sound on" : `Loading the year ${Math.round(progress * 100)}%`}</span>
        </div>
      </div>

      <div className="sb-tacho">
        <Tachometer value={value} />
      </div>
    </section>
  );
}
