import { brand, photos } from "../../../data/assets";
import { finale } from "../../../data/kratosWrapped";
import { Kinetic, Photo } from "../primitives";

/** SCENE 12 — THE FINAL FRAME (holds forever once reached) */
export function WrappedOutro() {
  const timing = [
    { s: 0.8, d: 1.0 },
    { s: 1.65, d: 1.0 },
    { s: 2.5, d: 1.3 },
  ];
  return (
    <section className="scene outro">
      <div className="outro-photo">
        <Photo photo={photos.carE01} grade="cyan" move="still" className="outro-hero" />
      </div>
      <div className="outro-shade" />
      <div className="outro-letterbox" aria-hidden="true" />

      <img src={brand.logoWhite} alt="Kratos Racing" className="outro-logo" draggable={false} />

      {finale.lines.map((line, i) => (
        <div key={line} className="beat outro-lines" style={{ ["--s" as string]: timing[i].s, ["--d" as string]: timing[i].d }}>
          <Kinetic text={line} variant={i === 2 ? "slam" : "slide"} delay={timing[i].s + 0.05} stagger={i === 2 ? 0.045 : 0.018} className={`ol ${i === 2 ? "ol-big" : ""}`} as="h2" />
        </div>
      ))}

      <div className="beat-hold outro-card" style={{ ["--s" as string]: 3.95 }}>
        <Kinetic text={finale.team} variant="slam" delay={4.0} stagger={0.03} className="oc-team" as="h1" />
        <Kinetic text={finale.hashtag} variant="slide" delay={4.55} stagger={0.02} className="oc-tag" as="p" />
        <Kinetic text={finale.wrapped} variant="slide" delay={4.9} stagger={0.02} className="oc-wrap" as="p" />
        <div className="oc-line" style={{ ["--d" as string]: "5.3s" }} />
        <p className="oc-sign mono" style={{ ["--d" as string]: "5.6s" }}>
          {finale.sign}
        </p>
      </div>
    </section>
  );
}
