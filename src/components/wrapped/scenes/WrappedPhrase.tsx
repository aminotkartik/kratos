import { brand } from "../../../data/assets";
import { phrase } from "../../../data/kratosWrapped";
import { Counter, Kinetic, Waveform } from "../primitives";

/** SCENE 05 — THE MOST PLAYED PHRASE (an audio player with an automotive soul) */
export function WrappedPhrase() {
  const words = phrase.text.split(" ");
  return (
    <section className="scene phrase">
      <div className="phrase-bg" aria-hidden="true">
        <span />
        <span />
      </div>

      <Kinetic text={phrase.kicker} variant="slam" delay={0.05} stagger={0.025} className="phrase-kicker" as="h2" />

      <div className="player">
        <div className="player-art">
          <div className="art-rings" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <img src={brand.markWhite} alt="" draggable={false} />
          <span className="art-vol mono">VOL. 2025–26</span>
        </div>

        <div className="player-info">
          <div className="now mono">
            <span className="now-dot" /> NOW STREAMING · EXPLICIT (WORKSHOP)
          </div>
          <h3 className="lyric-line" aria-label={phrase.text}>
            {words.map((w, i) => (
              <span key={i} className="lyric" style={{ ["--d" as string]: `${0.9 + i * 0.34}s` }} aria-hidden="true">
                {w}{" "}
              </span>
            ))}
          </h3>
          <div className="player-meta">
            {phrase.artist} · <em>{phrase.album}</em>
          </div>

          <div className="wave-wrap">
            <Waveform bars={72} className="wf-base" seed={2} />
            <Waveform bars={72} className="wf-lit" seed={2} />
          </div>

          <div className="prog">
            <span className="mono time">
              0:0<Counter to={5} from={0.5} dur={4.6} ease="linear" />
            </span>
            <div className="prog-track">
              <i />
              <b />
            </div>
            <span className="mono time">0:06</span>
          </div>

          <div className="ctrl" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zM20 6v12L9.5 12z" fill="currentColor" /></svg>
            <span className="ctrl-play">
              <svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>
            </span>
            <svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM4 6v12l10.5-6z" fill="currentColor" transform="scale(-1 1) translate(-24 0)" /></svg>
          </div>
        </div>

        <div className="plays">
          <div className="plays-lab mono">{phrase.playsLabel}</div>
          <div className="plays-num">
            <Counter to={phrase.plays} from={0.8} dur={3.2} ease="inOutCubic" />
          </div>
          <div className="plays-lab mono">TIMES.</div>
        </div>
      </div>

      <div className="toast" role="status">
        <span className="toast-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor" /></svg>
        </span>
        <span className="toast-txt">
          <b>{phrase.toast.title}</b>
          <span>{phrase.toast.body}</span>
        </span>
        <span className="toast-time mono">NOW</span>
      </div>
    </section>
  );
}
