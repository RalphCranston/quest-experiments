// Procedural Web Audio Synthesizer for Tabletop Kart AR
// Zero external audio assets needed; 100% Quest 3 & Desktop compatible.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.unlocked = false;

    // Continuous engine & drift oscillators
    this.engineOsc = null;
    this.engineGain = null;
    this.driftNoise = null;
    this.driftFilter = null;
    this.driftGain = null;
  }

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.42;
    this.master.connect(this.ctx.destination);
    this.unlocked = true;
    this._initContinuous();
  }

  _initContinuous() {
    if (!this.ctx) return;
    // Engine purr (soft triangle + lowpass)
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 55;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.0;
    osc.connect(filter).connect(gain).connect(this.master);
    osc.start();
    this.engineOsc = osc;
    this.engineGain = gain;

    // Drift tire hiss (filtered noise buffer)
    const bufSize = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const dFilter = this.ctx.createBiquadFilter();
    dFilter.type = 'bandpass';
    dFilter.frequency.value = 1800;
    dFilter.Q.value = 2.4;
    const dGain = this.ctx.createGain();
    dGain.gain.value = 0.0;
    src.connect(dFilter).connect(dGain).connect(this.master);
    src.start();
    this.driftNoise = src;
    this.driftFilter = dFilter;
    this.driftGain = dGain;
  }

  updateContinuous({ speedNorm = 0, drifting = false, driftTier = 0, boosting = false, active = false } = {}) {
    if (!this.ctx || !this.enabled || !this.engineGain) return;
    const t = this.ctx.currentTime;
    if (!active) {
      this.engineGain.gain.setTargetAtTime(0, t, 0.08);
      this.driftGain.gain.setTargetAtTime(0, t, 0.05);
      return;
    }

    const basePitch = 58 + speedNorm * 95 + (boosting ? 34 : 0);
    this.engineOsc.frequency.setTargetAtTime(basePitch, t, 0.06);
    this.engineGain.gain.setTargetAtTime(0.035 + speedNorm * 0.055, t, 0.08);

    if (drifting && speedNorm > 0.25) {
      this.driftFilter.frequency.setTargetAtTime(1400 + driftTier * 450, t, 0.06);
      this.driftGain.gain.setTargetAtTime(0.05 + driftTier * 0.015, t, 0.04);
    } else {
      this.driftGain.gain.setTargetAtTime(0, t, 0.04);
    }
  }

  _tone(freq, dur, type = 'sine', vol = 0.2, freqEnd = null, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, freq = 900, vol = 0.2, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq, t0);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t0);
  }

  countdown(isGo) {
    if (isGo) {
      this._tone(880, 0.42, 'triangle', 0.26);
      this._tone(1174.66, 0.42, 'triangle', 0.2, null, 0.02);
    } else {
      this._tone(440, 0.18, 'triangle', 0.22);
    }
  }

  hop() {
    this._tone(210, 0.09, 'sine', 0.15, 360);
  }

  driftTier(tier) {
    const freqs = [0, 520, 680, 880];
    this._tone(freqs[tier] || 520, 0.12, 'triangle', 0.16, (freqs[tier] || 520) * 1.18);
  }

  boost(strength = 1) {
    this._tone(240, 0.28, 'sawtooth', 0.14 * strength, 620);
    this._noise(0.24, 1800, 0.14 * strength);
  }

  coin() {
    this._tone(987.77, 0.08, 'sine', 0.18);
    this._tone(1318.51, 0.18, 'sine', 0.18, null, 0.065);
  }

  itemTick() {
    this._tone(640 + Math.random() * 160, 0.045, 'square', 0.08);
  }

  itemAward() {
    this._tone(587.33, 0.1, 'triangle', 0.2);
    this._tone(783.99, 0.1, 'triangle', 0.2, null, 0.07);
    this._tone(1046.5, 0.22, 'triangle', 0.24, null, 0.14);
  }

  fireShell() {
    this._tone(480, 0.14, 'sawtooth', 0.18, 170);
    this._noise(0.1, 1400, 0.12);
  }

  shellBounce() {
    this._tone(340, 0.07, 'triangle', 0.14, 220);
  }

  hit() {
    this._noise(0.32, 620, 0.34);
    this._tone(180, 0.28, 'sawtooth', 0.22, 55);
  }

  balloonPop() {
    this._noise(0.14, 1800, 0.28);
    this._tone(520, 0.11, 'sine', 0.24, 150);
  }

  bananaDrop() {
    this._tone(320, 0.09, 'sine', 0.14, 210);
  }

  starPower() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => this._tone(n, 0.14, 'triangle', 0.18, null, i * 0.06));
  }

  lightning() {
    this._noise(0.55, 1100, 0.35);
    this._tone(960, 0.25, 'sawtooth', 0.2, 120);
  }

  lap(isFinal) {
    if (isFinal) {
      [523, 659, 784, 1046].forEach((n, i) => this._tone(n, 0.18, 'triangle', 0.22, null, i * 0.075));
    } else {
      this._tone(587, 0.12, 'triangle', 0.18);
      this._tone(880, 0.22, 'triangle', 0.2, null, 0.1);
    }
  }

  finish(place = 1) {
    const chord = place === 1 ? [523, 659, 784, 1046, 1318] : [440, 554, 659, 880];
    chord.forEach((n, i) => this._tone(n, 0.28, 'triangle', 0.2, null, i * 0.09));
  }

  sideAdapt() {
    // Very subtle tactile chime when glowing edge bar adapts to viewer's side
    this._tone(660, 0.09, 'sine', 0.07, 790);
  }

  uiClick() {
    this._tone(540, 0.05, 'sine', 0.12, 660);
  }
}

export const sound = new SoundEngine();
