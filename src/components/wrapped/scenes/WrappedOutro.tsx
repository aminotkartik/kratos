import { brand, photos } from "../../../data/assets";
import { finale } from "../../../data/kratosWrapped";
import { Kinetic, Photo } from "../primitives";

/**
 * SCENE 12 — THE FINAL FRAME
 *
 * Deliberately pared back: the three shouted lines are gone. The reel ends on
 * the closing card only — team, hashtag, year, and the sign-off — so the last
 * thing on screen is the thing people should screenshot.
 */
export function WrappedOutro() {
  return (
    <section className="scene outro">
      <div className="outro-photo">
        <Photo photo={photos.carE01} grade="cyan" move="still" className="outro-hero" />
      </div>
      <div className="outro-shade" />

      <img src={brand.logoWhite} alt="Kratos Racing" className="outro-logo" draggable={false} />

      <div className="beat-hold outro-card" style={{ ["--s" as string]: 0.45 }}>
        <Kinetic text={finale.team} variant="slam" delay={0.5} stagger={0.03} className="oc-team" as="h1" />
        <Kinetic text={finale.hashtag} variant="slide" delay={1.05} stagger={0.02} className="oc-tag" as="p" />
        <Kinetic text={finale.wrapped} variant="slide" delay={1.4} stagger={0.02} className="oc-wrap" as="p" />
        <div className="oc-line" style={{ ["--d" as string]: "1.8s" }} />
        <p className="oc-sign" style={{ ["--d" as string]: "2.1s" }}>
          {finale.sign}
        </p>
      </div>
    </section>
  );
}
