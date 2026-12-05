import { photos, type Photo as PhotoT } from "../../../data/assets";
import { workshop } from "../../../data/kratosWrapped";
import { Counter, Kinetic, Photo, Sparks } from "../primitives";

/* Each of the six montage photographs now holds ten times longer than the old
   0.374s cut (3.74s). At the previous speed the frames strobed past faster than
   they could be read — every shot arrived and was gone before the eye landed on
   it. The chapter's own duration is derived from the same numbers, so the copy
   can only land once the last frame has held. */
const { cut: CUT, start: START } = workshop.montage;

type Frame = { tag: string; note: string; photo: PhotoT };

/** SCENE 03 — THE WORKSHOP NEVER SLEPT */
export function WorkshopMontage() {
  // Real workshop photographs (when supplied in the data file) are cut in first.
  const supplied: Frame[] = workshop.workshopPhotos.map((p, i) => ({ tag: "WORKSHOP", note: `FRAME ${i + 1}`, photo: p }));
  const frames: Frame[] = [...supplied, ...workshop.reel].slice(0, 6);
  const holdAt = START + frames.length * CUT;
  const moves = ["in", "left", "out", "right", "in", "up"] as const;
  const grades = ["cyan", "warm", "mono", "cyan", "warm", "night"] as const;

  return (
    <section className="scene workshop">
      {frames.map((f, i) => (
        <div key={i} className="cut" style={{ ["--s" as string]: `${START + i * CUT}s`, ["--len" as string]: `${CUT}s` }}>
          <Photo photo={f.photo} grade={grades[i % grades.length]} move={moves[i % moves.length]} dur={CUT + 0.3} />
          <div className="cut-hud mono">
            <span className="cut-no">{String(i + 1).padStart(2, "0")}</span>
            <span className="cut-tag">{f.tag}</span>
            <span className="cut-note">{f.note}</span>
          </div>
          <div className="cut-cross" />
        </div>
      ))}

      <div className="cut-hold" style={{ ["--s" as string]: `${holdAt}s` }}>
        <Photo photo={photos.carE01} grade="night" move="in" dur={4} />
      </div>
      <div className="workshop-shade" style={{ ["--s" as string]: `${holdAt}s` }} />
      <Sparks count={34} seed={9} color="var(--warm)" origin="bottom" className="ws-sparks" />

      <div className="workshop-copy">
        <Kinetic text={workshop.headline[0]} variant="slam" delay={holdAt + 0.05} stagger={0.02} className="ws-h1" as="h2" />
        <Kinetic text={workshop.headline[1]} variant="slam" delay={holdAt + 0.65} stagger={0.02} className="ws-h2" as="h2" />
      </div>

      <div className="workshop-stat beat-hold" style={{ ["--s" as string]: holdAt + 1.5 }}>
        <div className="ws-num">
          <Counter to={workshop.allNighters} from={holdAt + 1.55} dur={0.95} />
        </div>
        <div className="ws-num-label">ALL-NIGHTERS.</div>
        <div className="ws-badge" style={{ ["--d" as string]: `${holdAt + 2.15}s` }}>
          <span className="ws-badge-dot" /> {workshop.survivorBadge}
        </div>
      </div>
    </section>
  );
}
