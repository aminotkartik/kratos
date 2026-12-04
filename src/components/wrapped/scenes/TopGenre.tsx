import { photos } from "../../../data/assets";
import { genre } from "../../../data/kratosWrapped";
import { CadArt, CfdArt, GearArt, PcbArt } from "../art";
import { Kinetic, Photo, Sparks } from "../primitives";

const windows = [
  { cls: "gw-tl", title: "CAD // CHASSIS_FINAL_v47.step", art: <CadArt />, at: 0.5 },
  { cls: "gw-br", title: "CFD // RUN_003 (CRASHED)", art: <CfdArt />, at: 1.0 },
  { cls: "gw-tr", title: "PCB // BMS_REV_C", art: <PcbArt />, at: 1.5 },
  { cls: "gw-bl", title: "SHOP // MACHINE 02", art: <GearArt />, at: 2.0 },
];

/** SCENE 07 — YOUR TOP GENRE (extreme racing-game interface) */
export function TopGenre() {
  const [first, ...rest] = genre.name.toUpperCase().split(" ");
  return (
    <section className="scene genre">
      <div className="genre-bg">
        <Photo photo={photos.car2022} grade="warm" move="in" dur={4.4} />
      </div>
      <div className="speedlines" aria-hidden="true" />
      <Sparks count={28} seed={7} color="var(--warm)" className="genre-sparks" />

      <div className="game-hud mono" aria-hidden="true">
        <span>LAP 07/07</span>
        <span>SECTOR 3 · PANIC</span>
        <span>PB: 11:59 PM</span>
      </div>
      <div className="panic-meter mono" aria-hidden="true">
        <span>PANIC</span>
        <div>
          <i />
        </div>
        <span>MAX</span>
      </div>

      {windows.map((w) => (
        <figure key={w.cls} className={`gwin ${w.cls}`} style={{ ["--d" as string]: `${w.at}s` }}>
          <figcaption className="mono">{w.title}</figcaption>
          {w.art}
        </figure>
      ))}

      <div className="genre-copy">
        <Kinetic text={genre.kicker} variant="slide" delay={0.05} stagger={0.03} className="genre-kicker" as="h2" />
        <Kinetic text={first} variant="slam" delay={1.0} stagger={0.03} className="genre-a" as="h1" />
        <Kinetic text={`${rest.join(" ")}.`} variant="slam" delay={1.25} stagger={0.05} className="genre-b" as="h1" />
        <p className="genre-sub mono" style={{ ["--d" as string]: "2.3s" }}>
          {`> ${genre.sub}`}
          <span className="caret" />
        </p>
      </div>

      <div className="genre-chart mono" aria-hidden="true">
        {genre.chart.slice(1).map((g, i) => (
          <span key={g} style={{ ["--d" as string]: `${2.6 + i * 0.2}s` }}>
            #{i + 2} {g.toUpperCase()}
          </span>
        ))}
      </div>
    </section>
  );
}
