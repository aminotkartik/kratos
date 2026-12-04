import { photos } from "../../../data/assets";
import { artist } from "../../../data/kratosWrapped";
import { SanderDisc } from "../art";
import { Kinetic, Photo, Sparks, Waveform } from "../primitives";

/** SCENE 10 — YOUR TOP ARTIST */
export function TopArtist() {
  const parts = artist.name.toUpperCase().split(" ");
  const last = parts.pop() as string;
  return (
    <section className="scene artist">
      <div className="artist-bg">
        <Photo photo={photos.car2023} grade="duo" move="in" dur={4.5} />
      </div>
      <Sparks count={30} seed={12} color="var(--text-2)" className="artist-dust" />

      <div className="artist-copy">
        <Kinetic text={artist.kicker} variant="slide" delay={0.05} stagger={0.03} className="artist-kicker" as="h2" />
        <div className="verified mono" style={{ ["--d" as string]: "0.5s" }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="var(--accent)" /><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#121212" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          VERIFIED ARTIST
        </div>
        {parts.length > 0 && <Kinetic text={parts.join(" ")} variant="drop" delay={0.4} stagger={0.04} className="artist-pre" as="h2" />}
        <Kinetic text={last} variant="slam" delay={0.65} stagger={0.055} className="artist-name" as="h1" />
        <div className="featuring" style={{ ["--d" as string]: "1.5s" }}>
          <span className="mono">FEATURING</span> <b>{artist.featuring.toUpperCase()}</b>
        </div>
        <ol className="tracks mono">
          {artist.tracks.map((t, i) => (
            <li key={t} style={{ ["--d" as string]: `${2.0 + i * 0.28}s` }}>
              <span>{i + 1}</span>
              <em>{t}</em>
              <Waveform bars={14} className="trk-wf" seed={i + 5} />
            </li>
          ))}
        </ol>
      </div>

      <div className="artist-disc">
        <div className="soundrings" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <SanderDisc />
      </div>
    </section>
  );
}
