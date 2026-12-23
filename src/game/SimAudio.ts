/**
 * Automotive Simulator Web Audio Synthesizer.
 * Synthesizes real-time RPM engine rumble, dual-tone car horn,
 * turn indicator relay clicker, brake hiss, and checkpoint chimes.
 */
class SimAudioEngine {
  private ctx: AudioContext | null = null;
  private initialized = false;
  private enabled = false;
  private masterGain: GainNode | null = null;
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private hornOsc1: OscillatorNode | null = null;
  private hornOsc2: OscillatorNode | null = null;
  private hornGain: GainNode | null = null;
  private lastBrakeAt = 0;

  private ensureInit() {
    if (this.initialized || typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Engine harmonic oscillator pair
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 175;
      filter.Q.value = 2.6;

      const gain = ctx.createGain();
      gain.gain.value = 0.14;

      const osc1 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc1.frequency.value = 54;

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 27;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      osc1.start();
      osc2.start();

      this.engineOsc1 = osc1;
      this.engineOsc2 = osc2;
      this.engineFilter = filter;
      this.engineGain = gain;

      // Dual-tone real automotive horn (F4 + A4 filtered)
      const hFilter = ctx.createBiquadFilter();
      hFilter.type = "lowpass";
      hFilter.frequency.value = 1200;

      const hGain = ctx.createGain();
      hGain.gain.value = 0;

      const h1 = ctx.createOscillator();
      h1.type = "sawtooth";
      h1.frequency.value = 349.23;

      const h2 = ctx.createOscillator();
      h2.type = "sawtooth";
      h2.frequency.value = 440;

      h1.connect(hFilter);
      h2.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(master);

      h1.start();
      h2.start();

      this.hornOsc1 = h1;
      this.hornOsc2 = h2;
      this.hornGain = hGain;

      this.initialized = true;
    } catch {
      // Audio unavailable
    }
  }

  setEnabled(next: boolean) {
    this.enabled = next;
    if (next) this.ensureInit();
    if (!this.ctx || !this.masterGain) return;
    if (next && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(next ? 0.36 : 0, now, 0.08);
  }

  updateEngine({
    rpmNorm,
    speedKmh,
    accelerating,
    braking,
  }: {
    rpmNorm: number;
    speedKmh: number;
    accelerating: boolean;
    braking: boolean;
  }) {
    if (!this.enabled || !this.ctx || !this.engineOsc1 || !this.engineOsc2 || !this.engineFilter || !this.engineGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const rpm = Math.max(0.12, Math.min(1, rpmNorm));
    const freq = 44 + rpm * 124;

    this.engineOsc1.frequency.setTargetAtTime(freq, now, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(freq * 0.5, now, 0.05);
    this.engineFilter.frequency.setTargetAtTime(
      140 + rpm * 460 + (accelerating ? 150 : 0),
      now,
      0.06
    );
    this.engineGain.gain.setTargetAtTime(
      0.11 + rpm * 0.14 + (accelerating ? 0.05 : 0),
      now,
      0.06
    );

    if (braking && speedKmh > 28 && now - this.lastBrakeAt > 0.6) {
      this.lastBrakeAt = now;
      this.playBrakeSqueal();
    }
  }

  setHorn(active: boolean) {
    if (!this.enabled || !this.ctx || !this.hornGain) return;
    const now = this.ctx.currentTime;
    this.hornGain.gain.setTargetAtTime(active ? 0.24 : 0, now, 0.02);
  }

  playIndicatorClick(isHigh: boolean) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(isHigh ? 920 : 680, now);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  private playBrakeSqueal() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.2);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playArrivalChime() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      g.gain.setValueAtTime(0.09, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.37);
    });
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.initialized = false;
    }
  }
}

export const simAudio = new SimAudioEngine();
