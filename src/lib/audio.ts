/**
 * Tiny WebAudio synth — electric-motor startup, hum, hits, whooshes.
 * Nothing is created or played until `init()` is called from a user gesture.
 *
 * The same voice code also renders the soundtrack *offline* for the MP4 export:
 * an `OfflineAudioContext` can build the exact same graph and render it faster
 * than realtime, sample-accurate, so the video and its audio never drift.
 */
import type { ChapterId } from "../data/kratosWrapped";
import { chapters, chapterStartMs, totalMs } from "../data/kratosWrapped";
import { cueSchedule } from "./cues";

export type CueName = "ignite" | "tick" | "hit" | "whoosh" | "alarm" | "ping" | "riser" | "sting";

/** How loud the whole soundtrack sits. Shared by live playback and the export. */
const MASTER_GAIN = 0.8;
/** The drone fades out this long after the reel starts (matches the app's timer). */
const DRONE_MS = 4500;

/**
 * Deterministic white noise. `Math.random` would make every export sound
 * slightly different; a fixed seed means the exported file is reproducible.
 */
function makeNoise(ctx: BaseAudioContext, seconds = 1, seed = 0x9e3779b9): AudioBuffer {
  const rate = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.max(1, Math.floor(rate * seconds)), rate);
  const d = buf.getChannelData(0);
  let s = seed >>> 0;
  for (let i = 0; i < d.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    d[i] = (s / 0xffffffff) * 2 - 1;
  }
  return buf;
}

/**
 * The voices. Every method takes an absolute time in the target context and
 * schedules against it, so the same code drives live playback (where the time is
 * `ctx.currentTime`) and an offline render (where it is the cue's timestamp).
 */
class Voices {
  constructor(
    private ctx: BaseAudioContext,
    private master: AudioNode,
    private noise: AudioBuffer,
  ) {}

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private osc(type: OscillatorType, f0: number, f1: number, t: number, dur: number, peak: number, lp?: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    this.env(g, t, peak, Math.min(0.02, dur / 4), dur);
    let node: AudioNode = o;
    if (lp) {
      const f = this.ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = lp;
      o.connect(f);
      node = f;
    }
    node.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.1);
  }

  private burst(t: number, dur: number, peak: number, f0: number, f1: number, q = 1.2) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = this.ctx.createGain();
    this.env(g, t, peak, dur * 0.4, dur * 0.6);
    s.connect(f).connect(g).connect(this.master);
    s.start(t);
    s.stop(t + dur + 0.1);
  }

  /** persistent low electric hum, from `t` until `stopAt` */
  drone(t: number, stopAt: number) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 2);
    const a = this.ctx.createOscillator();
    a.type = "sine";
    a.frequency.value = 55;
    const b = this.ctx.createOscillator();
    b.type = "triangle";
    b.frequency.value = 110.6;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.4;
    const lg = this.ctx.createGain();
    lg.gain.value = 0.02;
    lfo.connect(lg).connect(g.gain);
    a.connect(g);
    b.connect(g);
    g.connect(this.master);
    a.start(t);
    b.start(t);
    lfo.start(t);
    [a, b, lfo].forEach((o) => o.stop(stopAt + 2));
    if (stopAt > t) g.gain.setTargetAtTime(0.0001, stopAt, 0.4);
  }

  cue(name: CueName, t: number) {
    switch (name) {
      case "ignite": {
        // electric motor spool-up
        this.osc("sawtooth", 40, 210, t, 3.0, 0.16, 500);
        this.osc("sine", 180, 3400, t + 0.1, 2.9, 0.05);
        this.osc("square", 90, 420, t + 0.1, 2.9, 0.025, 900);
        this.burst(t, 3, 0.05, 200, 2600, 0.7);
        break;
      }
      case "tick":
        this.osc("square", 2100, 1500, t, 0.03, 0.05);
        break;
      case "hit":
        this.osc("sine", 120, 38, t, 0.5, 0.5);
        this.burst(t, 0.3, 0.25, 3000, 300, 0.6);
        break;
      case "whoosh":
        this.burst(t, 0.55, 0.22, 350, 3600, 0.9);
        break;
      case "alarm":
        for (let i = 0; i < 3; i++) {
          this.osc("square", 880, 880, t + i * 0.26, 0.12, 0.05);
          this.osc("square", 660, 660, t + i * 0.26 + 0.13, 0.12, 0.05);
        }
        break;
      case "ping":
        this.osc("sine", 1320, 1320, t, 0.45, 0.12);
        this.osc("sine", 1980, 1980, t, 0.3, 0.05);
        break;
      case "riser":
        this.osc("sawtooth", 90, 1100, t, 1.4, 0.1, 1800);
        this.burst(t, 1.4, 0.08, 400, 5000, 0.8);
        break;
      case "sting":
        [110, 164.8, 220, 329.6].forEach((f, i) => this.osc("sawtooth", f, f * 0.995, t + i * 0.02, 1.8, 0.06, 1400));
        this.osc("sine", 70, 40, t, 0.9, 0.4);
        break;
    }
  }
}

class KratosAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices: Voices | null = null;
  private droneOn = false;
  muted = false;

  get ready() {
    return !!this.ctx;
  }

  init() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : MASTER_GAIN;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp).connect(this.ctx.destination);
    this.voices = new Voices(this.ctx, this.master, makeNoise(this.ctx));
    void this.ctx.resume();
  }

  /** current mute state, so UI toggles can render the right icon */
  isMuted() {
    return this.muted;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : MASTER_GAIN, this.ctx.currentTime, 0.05);
  }

  /** persistent low electric hum; it fades itself out after the intro */
  startDrone() {
    if (!this.ctx || !this.voices || this.droneOn) return;
    const t = this.ctx.currentTime;
    this.voices.drone(t, t + DRONE_MS / 1000);
    this.droneOn = true;
    window.setTimeout(() => (this.droneOn = false), DRONE_MS);
  }

  stopDrone() {
    this.droneOn = false;
  }

  cue(name: CueName) {
    if (!this.ctx || !this.voices) return;
    this.voices.cue(name, this.ctx.currentTime + 0.01);
    if (name === "ignite") this.startDrone();
  }
}

export const audio = new KratosAudio();

/* ═══════════════════════════════════════════════════════════════════════════
   OFFLINE SOUNDTRACK — the same voices, rendered for the MP4 export.
   ═══════════════════════════════════════════════════════════════════════════ */

/** Seconds at which each chapter begins, derived from the one master timeline. */
export const chapterStartsSec: Array<{ id: ChapterId; at: number; ms: number }> = chapters.map((c, i) => ({
  id: c.id,
  at: chapterStartMs[i] / 1000,
  ms: c.ms,
}));

/**
 * Render the reel's full soundtrack into an AudioBuffer.
 *
 * Mirrors exactly what playback does: a whoosh as each chapter arrives, the
 * cue schedule for that chapter, Ignition's motor spool-up, and the drone that
 * hums under the first four and a half seconds.
 */
export async function renderSoundtrack(sampleRate = 48000): Promise<AudioBuffer> {
  const seconds = totalMs / 1000 + 0.5; // a little tail for the last reverb-ish decays
  const Offline = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!Offline) throw new Error("This browser cannot render audio offline.");
  const ctx = new Offline(2, Math.ceil(seconds * sampleRate), sampleRate);

  const master = ctx.createGain();
  master.gain.value = MASTER_GAIN;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);
  const voices = new Voices(ctx, master, makeNoise(ctx));

  for (const ch of chapterStartsSec) {
    voices.cue("whoosh", ch.at + 0.01);
    for (const ev of cueSchedule[ch.id] ?? []) voices.cue(ev.cue, ch.at + 0.01 + ev.at);
  }
  voices.drone(0, DRONE_MS / 1000);

  return ctx.startRendering();
}
