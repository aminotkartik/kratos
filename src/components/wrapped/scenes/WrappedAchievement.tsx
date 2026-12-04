import { photos } from "../../../data/assets";
import { achievements as A } from "../../../data/kratosWrapped";
import { Counter, Kinetic, Photo, Sparks, Tag } from "../primitives";

/** SCENE 11 — THE CHAMPIONSHIP REVEAL (humour → genuine pride). Each fact stays attached to its own season. */
export function WrappedAchievement() {
  return (
    <section className="scene champs">
      {/* BEAT A — Formula Bharat 2025 overall champions */}
      <div className="beat champ-beat" style={{ ["--s" as string]: 0, ["--d" as string]: 2.0 }}>
        <Photo photo={photos.trophy} grade="none" move="in" dur={4} className="champ-photo bright" />
        <div className="champ-shade-l" />
        <Sparks count={40} seed={21} color="#fff" origin="center" className="champ-confetti" />
        <div className="champ-copy">
          <Tag tone="cyan">{A.fb2025.event} · {A.fb2025.venue.toUpperCase()}</Tag>
          <Kinetic text="OVERALL" variant="slam" delay={0.2} stagger={0.04} className="champ-mega" as="h2" />
          <Kinetic text="CHAMPIONS" variant="slam" delay={0.45} stagger={0.04} className="champ-mega champ-cy" as="h2" />
        </div>
      </div>

      {/* BEAT B — dynamics sweep */}
      <div className="beat champ-beat" style={{ ["--s" as string]: 1.85, ["--d" as string]: 2.7 }}>
        <Photo photo={photos.winners} grade="cyan" move="left" dur={4} className="champ-photo" />
        <div className="champ-shade-l" />
        <div className="champ-copy wide">
          <Tag tone="cyan">{A.fb2025.event}</Tag>
          <Kinetic text={A.fb2025.dynamics} variant="slide" delay={2.0} stagger={0.02} className="champ-h" as="h2" />
          <div className="p1-grid">
            {A.fb2025.wins.map((w, i) => (
              <div key={w.event} className="p1" style={{ ["--d" as string]: `${2.35 + i * 0.18}s` }}>
                <b>{w.place}</b>
                <span>{w.event}</span>
              </div>
            ))}
          </div>
          <div className="champ-extras" style={{ ["--d" as string]: "3.15s" }}>
            <span className="ex ex-silver"><b>{A.fb2025.second.place}</b> {A.fb2025.second.event}</span>
            {A.fb2025.special.map((s) => (
              <span key={s} className="ex ex-star">★ {s}</span>
            ))}
          </div>
        </div>
      </div>

      {/* BEAT C — national + world */}
      <div className="beat champ-beat" style={{ ["--s" as string]: 4.4, ["--d" as string]: 1.9 }}>
        <Photo photo={photos.stage2} grade="cyan" move="right" dur={4} className="champ-photo dim" />
        <div className="champ-shade-full" />
        <div className="duo-stats">
          <div className="ds">
            <div className="ds-num"><Counter to={A.nationalChampionships.value} from={4.55} dur={0.85} /><span>×</span></div>
            <div className="ds-lab">{A.nationalChampionships.label}</div>
          </div>
          <div className="ds-sep" />
          <div className="ds">
            <div className="ds-num ds-cy"><span>#</span><Counter to={A.fsg2023.rank} from={4.8} dur={0.85} /></div>
            <div className="ds-lab">{A.fsg2023.label}</div>
            <div className="ds-sub mono">{A.fsg2023.event}</div>
          </div>
        </div>
        <figure className="polaroid" style={{ ["--d" as string]: "5.1s" }}>
          <img src={photos.fsgTeam.src} alt={photos.fsgTeam.alt} draggable={false} />
          <figcaption className="mono">HOCKENHEIMRING · FSG 2023</figcaption>
        </figure>
      </div>

      {/* BEAT D — the emotional payoff (holds) */}
      <div className="beat-hold champ-beat" style={{ ["--s" as string]: 6.15 }}>
        <Photo photo={photos.pit} grade="none" move="in" dur={5} className="champ-photo bright2" />
        <div className="champ-shade-l strong" />
        <div className="champ-copy wide">
          <Kinetic text={A.lines[0]} variant="slide" delay={6.3} stagger={0.03} className="all-1" as="h2" />
          <Kinetic text={A.lines[1]} variant="slide" delay={6.95} stagger={0.03} className="all-1" as="h2" />
          <Kinetic text={A.lines[2]} variant="slam" delay={7.6} stagger={0.045} className="all-2" as="h2" />
        </div>
        <div className="next-chip" style={{ ["--d" as string]: "8.0s" }}>
          <span className="mono">{A.fb2026.chapter}</span>
          <b>{A.fb2026.event}</b>
          <em>{A.fb2026.result}</em>
        </div>
      </div>
    </section>
  );
}
