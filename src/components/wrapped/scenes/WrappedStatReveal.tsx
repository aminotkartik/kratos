import { photos, type Photo as PhotoT } from "../../../data/assets";
import { statSlides, chapters } from "../../../data/kratosWrapped";
import { useStep } from "../../../hooks/useChapterTimeline";
import { Counter, Kinetic, Photo } from "../primitives";

const bgs: PhotoT[] = [photos.car2022, photos.car2023, photos.car2024, photos.carE01, photos.car2018, photos.car2017];
const START = 0.4;
const DUR = chapters.find((c) => c.id === "numbers")!.ms / 1000;
const STEP = (DUR - 0.9) / statSlides.length;

/** SCENE 02 — THE YEAR IN NUMBERS (telemetry channels, one massive reading at a time) */
export function WrappedStatReveal() {
  const n = statSlides.length;
  const step = useStep(n, START, STEP);
  const s = statSlides[step];
  const t0 = START + step * STEP;
  const dir = step % 2 === 0 ? "l" : "r";
  const digits = String(s.value).length;

  return (
    <section className="scene stats">
      <div className="stats-bg" key={`bg${step}`}>
        <Photo photo={bgs[step % bgs.length]} grade="cyan" move={dir === "l" ? "left" : "right"} dur={STEP + 0.4} />
      </div>
      <div className="stats-speed" key={`sp${step}`} />

      <div className={`stats-marquee m-${dir}`} key={`mq${step}`} aria-hidden="true">
        <span>{`${s.label} `.repeat(4)}</span>
      </div>

      <aside className="stats-channels mono" aria-hidden="true">
        <div className="sc-head">TELEMETRY // LIVE</div>
        {statSlides.map((x, i) => (
          <div key={x.id} className={`sc-row ${i === step ? "on" : i < step ? "done" : ""}`}>
            <span>{x.channel}</span>
            <i />
          </div>
        ))}
      </aside>

      <div className="stats-main" key={`m${step}`}>
        <div className="stats-idx mono">
          READING {String(step + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}
        </div>
        <div className={`stat-num digits-${digits}`}>
          <span className="stat-ghost" aria-hidden="true">
            {s.value}
          </span>
          <Counter to={s.value} from={t0 + 0.05} dur={Math.min(1.0, STEP - 0.25)} className="stat-val" />
          {s.unit && <span className="stat-unit">{s.unit}</span>}
        </div>
        <Kinetic text={s.label} variant="slide" delay={0.15} stagger={0.018} className="stat-label" as="h2" />
        {s.quip && <p className="stat-quip mono">{`> ${s.quip}`}</p>}
      </div>
    </section>
  );
}
