/**
 * Tiny WebAudio synth — electric-motor startup, hum, hits, whooshes.
 * Nothing is created or played until `init()` is called from a user gesture.
 */
export type CueName = "ignite" | "tick" | "hit" | "whoosh" | "alarm" | "ping" | "riser" | "sting";

class KratosAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private droneNodes: AudioNode[] = [];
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
    this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp).connect(this.ctx.destination);
    // 1s of white noise reused for whooshes/impacts
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    void this.ctx.resume();
  }

  /** current mute state, so UI toggles can render the right icon */
  isMuted() {
    return this.muted;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private osc(type: OscillatorType, f0: number, f1: number, t: number, dur: number, peak: number, lp?: number) {
    if (!this.ctx || !this.master) return;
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
    if (!this.ctx || !this.master || !this.noise) return;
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

  /** persistent low electric hum */
  startDrone() {
    if (!this.ctx || !this.master || this.droneNodes.length) return;
    const t = this.ctx.currentTime;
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
    a.start();
    b.start();
    lfo.start();
    this.droneNodes = [a, b, lfo, g];
  }

  stopDrone() {
    if (!this.ctx) return;
    const [a, b, lfo, g] = this.droneNodes as [OscillatorNode, OscillatorNode, OscillatorNode, GainNode];
    if (!g) return;
    const t = this.ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0.0001, t, 0.4);
    [a, b, lfo].forEach((o) => o.stop(t + 2));
    this.droneNodes = [];
  }

  cue(name: CueName) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case "ignite": {
        // electric motor spool-up
        this.osc("sawtooth", 40, 210, t, 3.0, 0.16, 500);
        this.osc("sine", 180, 3400, t + 0.1, 2.9, 0.05);
        this.osc("square", 90, 420, t + 0.1, 2.9, 0.025, 900);
        this.burst(t, 3, 0.05, 200, 2600, 0.7);
        this.startDrone();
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

export const audio = new KratosAudio();
