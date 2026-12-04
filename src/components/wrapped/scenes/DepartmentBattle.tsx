import { deptWar } from "../../../data/kratosWrapped";
import { ArcArt } from "../art";
import { Counter, Kinetic } from "../primitives";

/** SCENE 06 — THE DEPARTMENTAL WAR */
export function DepartmentBattle() {
  return (
    <section className="scene war">
      {/* BEAT A — the face-off */}
      <div className="beat war-a" style={{ ["--s" as string]: 0, ["--d" as string]: 3.5 }}>
        <div className="war-side war-left">
          <div className="war-texture carbon" />
          <div className="war-tag mono">{deptWar.left.sub}</div>
          <Kinetic text={deptWar.left.name} variant="slide" delay={0.15} stagger={0.03} className="war-name" as="h2" />
        </div>
        <div className="war-side war-right">
          <div className="war-texture volt" />
          <ArcArt />
          <div className="war-tag mono">{deptWar.right.sub}</div>
          <Kinetic text={deptWar.right.name} variant="slideR" delay={0.3} stagger={0.03} className="war-name" as="h2" />
        </div>
        <div className="war-slash" />
        <div className="war-center">
          <div className="war-vs" aria-hidden="true">VS</div>
          <div className="war-shake" aria-label="handshake">🤝</div>
          <div className="war-times">
            <Counter to={deptWar.times} from={0.9} dur={1.2} />
            <span> TIMES.</span>
          </div>
        </div>
        <Kinetic text={deptWar.line} variant="rise" delay={2.0} stagger={0.02} className="war-line" as="h3" />
      </div>

      {/* BEAT B — the sub-wars */}
      <div className="beat-hold war-b" style={{ ["--s" as string]: 3.35 }}>
        <div className="war-b-head mono">
          <span className="war-b-blink" /> {deptWar.line} · DEPARTMENT RIVALRY INDEX
        </div>
        <div className="war-cards">
          {deptWar.matchups.map((m, i) => (
            <article key={m.a} className={`mcard mc-${m.style}`} style={{ ["--d" as string]: `${3.45 + i * 0.28}s` }}>
              <div className="mc-deco" aria-hidden="true" />
              <div className="mc-a">{m.a}</div>
              <div className="mc-vs mono">VS</div>
              <div className="mc-b">{m.b}</div>
              <p className="mc-joke">{m.joke}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
