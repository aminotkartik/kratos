import { photos } from "../../../data/assets";
import { toxic } from "../../../data/kratosWrapped";
import { useStep } from "../../../hooks/useChapterTimeline";
import { Counter, Kinetic, Photo } from "../primitives";

const statuses = ["Single", "In a relationship", "Engaged", "Married", toxic.status];

/** SCENE 09 — YOUR MOST TOXIC RELATIONSHIP */
export function ToxicRelationship() {
  const step = useStep(statuses.length, 0.9, 0.3);
  const done = step === statuses.length - 1;
  return (
    <section className="scene toxic">
      <div className="toxic-bg">
        <Photo photo={photos.car2024} grade="duo" move="out" dur={5} />
      </div>
      <div className="toxic-hearts" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ ["--i" as string]: i }}>♥</i>
        ))}
      </div>

      <Kinetic text={toxic.kicker} variant="slide" delay={0.05} stagger={0.02} className="toxic-kicker" as="h2" />

      <div className="toxic-pair">
        <div className="tp tp-a">
          <Kinetic text={toxic.a} variant="slam" delay={0.3} stagger={0.03} className="tp-name" as="h2" />
        </div>
        <div className="tp-mid" aria-hidden="true">
          <span className="tp-hand">🤝</span>
          <span className="tp-crack" style={{ ["--d" as string]: "2.3s" }} />
        </div>
        <div className="tp tp-b">
          <Kinetic text={toxic.b} variant="slam" delay={0.55} stagger={0.03} className="tp-name" as="h2" />
        </div>
      </div>

      <div className="rel-card" style={{ ["--d" as string]: "0.7s" }}>
        <div className="rel-head mono">RELATIONSHIP STATUS</div>
        <div className={`rel-status ${done ? "locked" : ""}`} key={step} aria-live="polite">
          {statuses[step]}
        </div>
        <div className="rel-foot mono">{done ? "Last updated 01:47 AM · by the workshop" : "Updating…"}</div>
      </div>

      <div className="toxic-others">
        <div className="to-head mono">ALSO ON THE TOXIC CHARTS</div>
        <div className="to-list">
          {toxic.others.map((o, i) => (
            <span key={o} style={{ ["--d" as string]: `${2.4 + i * 0.25}s` }}>
              {o}
            </span>
          ))}
        </div>
        <div className="to-fin mono" style={{ ["--d" as string]: "3.3s" }}>
          FINANCE LAUGHED <b><Counter to={toxic.financeLaughs} from={3.35} dur={0.85} /></b> {toxic.financeLine.toUpperCase()}
        </div>
      </div>
    </section>
  );
}
