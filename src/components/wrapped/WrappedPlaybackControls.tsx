import type { PlaybackStatus } from "../../hooks/useWrappedPlayback";

type Props = {
  status: PlaybackStatus;
  hidden: boolean;
  muted: boolean;
  fullscreen: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRestart: () => void;
  onMute: () => void;
  onFullscreen: () => void;
};

const I = {
  play: <path d="M8 5v14l11-7z" />,
  pause: <path d="M6 5h4v14H6zM14 5h4v14h-4z" />,
  next: <path d="M6 5l9 7-9 7zM17 5h2v14h-2z" />,
  prev: <path d="M18 5l-9 7 9 7zM5 5h2v14H5z" />,
  replay: <path d="M12 5V2L7 6.5 12 11V8a5 5 0 1 1-5 5H5a7 7 0 1 0 7-8z" />,
  sound: <path d="M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />,
  mute: <path d="M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2" />,
};

function Btn({ label, onClick, children, on }: { label: string; onClick: () => void; children: React.ReactNode; on?: boolean }) {
  return (
    <button type="button" className={`pc-btn ${on ? "on" : ""}`} onClick={onClick} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

export function WrappedPlaybackControls({ status, hidden, muted, fullscreen, onToggle, onNext, onPrev, onRestart, onMute, onFullscreen }: Props) {
  const playing = status === "playing";
  return (
    <div className={`pc-wrap ${hidden ? "hidden" : ""}`}>
      <div className="pc-hint mono" aria-hidden="true">
        <b>SPACE</b> PAUSE · <b>←/→</b> CHAPTER · <b>R</b> RESTART · <b>M</b> SOUND · <b>F</b> FULLSCREEN · <b>H</b> HIDE UI
      </div>
      <div className="pc" role="toolbar" aria-label="Playback controls">
        <Btn label="Previous chapter (←)" onClick={onPrev}>{I.prev}</Btn>
        <Btn label={playing ? "Pause (Space)" : status === "ended" ? "Replay (R)" : "Resume (Space)"} onClick={status === "ended" ? onRestart : onToggle} on>
          {playing ? I.pause : status === "ended" ? I.replay : I.play}
        </Btn>
        <Btn label="Skip chapter (→)" onClick={onNext}>{I.next}</Btn>
        <Btn label="Restart (R)" onClick={onRestart}>{I.replay}</Btn>
        <span className="pc-sep" />
        <Btn label={muted ? "Sound off (M)" : "Sound on (M)"} onClick={onMute}>{muted ? I.mute : I.sound}</Btn>
        <Btn label={fullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"} onClick={onFullscreen}>{I.full}</Btn>
      </div>
    </div>
  );
}
