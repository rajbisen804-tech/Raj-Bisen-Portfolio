/**
 * Procedural Web Audio Driving Sound Synthesizer.
 * Generates idle engine rumble, RPM-linked throttle harmonics,
 * brake hiss, reverse chime, checkpoint arrival triad, and ambient pad
 * without external audio assets.
 */
export default class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.initialized = false;
    this.masterGain = null;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.musicGain = null;
    this.lastBrakeAt = 0;
    this.lastReverseAt = 0;
  }

  _ensureInit() {
    if (this.initialized || typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Engine synthesizer chain (Sub triangle + Throaty sawtooth -> Lowpass filter)
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 180;
      engineFilter.Q.value = 3.2;

      const engineGain = ctx.createGain();
      engineGain.gain.value = 0.16;

      const osc1 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc1.frequency.value = 58;

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 29;

      osc1.connect(engineFilter);
      osc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);

      osc1.start();
      osc2.start();

      this.engineOsc1 = osc1;
      this.engineOsc2 = osc2;
      this.engineFilter = engineFilter;
      this.engineGain = engineGain;

      // Warm ambient synth pad (subtle fifth voicing)
      const musicGain = ctx.createGain();
      musicGain.gain.value = 0.045;
      const musicFilter = ctx.createBiquadFilter();
      musicFilter.type = "lowpass";
      musicFilter.frequency.value = 460;
      musicFilter.connect(musicGain);
      musicGain.connect(master);

      [110, 164.81, 220, 293.66].forEach((freq, i) => {
        const padOsc = ctx.createOscillator();
        padOsc.type = i % 2 === 0 ? "sine" : "triangle";
        padOsc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = 0.22;
        padOsc.connect(g);
        g.connect(musicFilter);
        padOsc.start();
      });

      this.musicGain = musicGain;
      this.initialized = true;
    } catch {
      // AudioContext unavailable in restricted environments
    }
  }

  setEnabled(nextEnabled) {
    this.enabled = Boolean(nextEnabled);
    if (this.enabled) {
      this._ensureInit();
    }
    if (!this.ctx || !this.masterGain) return;

    if (this.enabled && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.42 : 0, now, 0.09);
  }

  updatePhysics({ speedKmh = 0, rpmNorm = 0.14, accelerating = false, braking = false }) {
    if (!this.enabled || !this.ctx || !this.engineOsc1) return;
    const now = this.ctx.currentTime;

    const clampedRpm = Math.max(0.12, Math.min(1, rpmNorm));
    const baseFreq = 46 + clampedRpm * 135;
    const filterCutoff = 140 + clampedRpm * 480 + (accelerating ? 160 : 0);
    const engineVol = 0.12 + clampedRpm * 0.14 + (accelerating ? 0.05 : 0);

    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.06);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
    this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.07);
    this.engineGain.gain.setTargetAtTime(engineVol, now, 0.07);

    // Subtle brake hiss/chirp when braking from speed
    if (braking && speedKmh > 26 && now - this.lastBrakeAt > 0.55) {
      this.lastBrakeAt = now;
      this._playBrakeSweep();
    }
  }

  _playBrakeSweep() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.24);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playReverseBeep() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    if (now - this.lastReverseAt < 0.7) return;
    this.lastReverseAt = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playCheckpointArrival() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.065 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.48);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.5);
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
