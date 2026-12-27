/**
 * Procedural Web Audio API soundscape inspired by Gyre:
 * - Warm obsidian-bronze harmonic drone that breathes with well depth
 * - Subtle mechanical drum ratchet ticks synced to scroll velocity
 * - Soft filtered wind rush during fast descent
 * - Tactile bronze chimes for peel, reel switch, like, and add-to-bag
 * Zero external audio assets required.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneFilter = null;
    this.windGain = null;
    this.windFilter = null;
    this.lastRatchetAcc = 0;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master limiter + gain
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.ratio.value = 6;
    compressor.connect(ctx.destination);

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(compressor);

    // 1. Warm Bronze Room Drone (two detuned low oscillators through resonant lowpass)
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = 180;
    this.droneFilter.Q.value = 1.4;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.14;
    this.droneFilter.connect(droneGain);
    droneGain.connect(this.masterGain);

    this.droneOsc1 = ctx.createOscillator();
    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.value = 55; // A1 warm fundamental
    this.droneOsc1.connect(this.droneFilter);
    this.droneOsc1.start();

    this.droneOsc2 = ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.value = 82.41; // E2 fifth harmonic
    this.droneOsc2.detune.value = -6;
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.35;
    this.droneOsc2.connect(osc2Gain);
    osc2Gain.connect(this.droneFilter);
    this.droneOsc2.start();

    // 2. Soft Dive Wind (filtered pink-ish noise buffer)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 1.6;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 340;
    this.windFilter.Q.value = 0.85;

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.0001;

    noiseSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    noiseSource.start();
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.65, now, 0.25);
      }
    } else if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
  }

  /**
   * Called each animation frame with well depth p ∈ [0, 1] and scroll speed.
   */
  update(depthProgress, scrollVelocity) {
    if (!this.enabled || !this.ctx || !this.droneFilter) return;
    const now = this.ctx.currentTime;
    const speed = Math.min(Math.abs(scrollVelocity), 1.5);

    // Drone opens warmly as you descend into the golden floor pool
    const targetFreq = 135 + Math.sin(depthProgress * Math.PI) * 195 + speed * 140;
    this.droneFilter.frequency.setTargetAtTime(targetFreq, now, 0.12);

    // Dive wind swells gently with scroll speed
    const targetWind = Math.min(0.11, speed * 0.14);
    this.windGain.gain.setTargetAtTime(targetWind, now, 0.08);
    this.windFilter.frequency.setTargetAtTime(260 + speed * 520, now, 0.08);

    // Subtle mechanical 48-tooth drum ratchet ticks during motion
    this.lastRatchetAcc += speed * 0.42;
    if (this.lastRatchetAcc >= 1.0) {
      this.lastRatchetAcc = 0;
      this.playRatchetTick(0.028 + Math.min(speed * 0.04, 0.05));
    }
  }

  playRatchetTick(volume = 0.04) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.022);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  playPeel(opening = true) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opening ? 190 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 380 : 150, now + 0.22);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playReelSwitch() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [293.66, 440]; // D4 -> A4 warm interval
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      gain.gain.setValueAtTime(0.06, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.2);
    });
  }

  playLike() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.035);
      gain.gain.setValueAtTime(0.065, now + i * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.25);
    });
  }

  playBagAdd() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [392.0, 587.33].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.09, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.26);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.28);
    });
  }
}
