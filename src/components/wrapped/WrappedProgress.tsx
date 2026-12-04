import { useEffect, useRef } from "react";
import { chapters } from "../../data/kratosWrapped";
import type { PlaybackClock } from "../../hooks/useWrappedPlayback";

/** Discreet segmented progress bar. Fill is written straight to the DOM (no re-renders). */
export function WrappedProgress({ index, clock, onSeek, active }: { index: number; clock: PlaybackClock; onSeek: (i: number) => void; active: boolean }) {
  const fills = useRef<Array<HTMLElement | null>>([]);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const ms = clock.chapterMs();
      fills.current.forEach((el, i) => {
        if (!el) return;
        const p = !active ? 0 : i < index ? 1 : i === index ? Math.min(1, ms / chapters[i].ms) : 0;
        el.style.transform = `scaleX(${p})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [clock, index, active]);

  return (
    <nav className="progress" aria-label="Chapters">
      {chapters.map((c, i) => (
        <button key={c.id} className={`seg ${i === index && active ? "cur" : ""}`} style={{ flexGrow: c.ms }} onClick={() => onSeek(i)} aria-label={`Chapter ${i + 1}: ${c.label}`} tabIndex={-1}>
          <span>
            <i ref={(el) => { fills.current[i] = el; }} />
          </span>
        </button>
      ))}
    </nav>
  );
}
