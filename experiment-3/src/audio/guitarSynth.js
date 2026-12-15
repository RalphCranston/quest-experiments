// Self-contained Web Audio API plucked-guitar synthesizer, chord strummer, scale drone, and UI chimes.
import { midiToFreq } from '../theory/musicTheory.js';

class GuitarSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.activeTimers = new Set();
    this.activeNodes = new Set();
  }

  _ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.15;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.72;
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.bus = comp;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this._ensureCtx();
  }

  stopPlayback() {
    for (const id of this.activeTimers) clearTimeout(id);
    this.activeTimers.clear();
    const now = this.ctx ? this.ctx.currentTime : 0;
    for (const n of this.activeNodes) {
      try {
        if (n.gain) {
          n.gain.cancelScheduledValues(now);
          n.gain.setTargetAtTime(0.0001, now, 0.03);
        }
        if (n.stopAt) n.stopAt(now + 0.12);
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeNodes.clear();
  }

  pluckNote(midi, { delaySec = 0, duration = 1.65, volume = 0.34, bright = 1.0 } = {}) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delaySec;
    const freq = midiToFreq(midi);

    // Warm acoustic-electric hybrid tone: triangle fundamental + mellow saw harmonics + pluck transient
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, t0);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq, t0);
    osc2.detune.setValueAtTime(3.5, t0);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2, t0);

    const g1 = ctx.createGain();
    g1.gain.value = 0.62;
    const g2 = ctx.createGain();
    g2.gain.value = 0.24;
    const g3 = ctx.createGain();
    g3.gain.value = 0.14;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const startCutoff = Math.min(5800, freq * (4.8 * bright));
    const settleCutoff = Math.max(420, freq * 1.9);
    filter.frequency.setValueAtTime(startCutoff, t0);
    filter.frequency.exponentialRampToValueAtTime(settleCutoff, t0 + Math.min(0.85, duration * 0.6));
    filter.Q.value = 1.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(volume, t0 + 0.007);
    env.gain.exponentialRampToValueAtTime(volume * 0.45, t0 + 0.16);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc1.connect(g1).connect(filter);
    osc2.connect(g2).connect(filter);
    osc3.connect(g3).connect(filter);
    filter.connect(env).connect(this.bus);

    osc1.start(t0);
    osc2.start(t0);
    osc3.start(t0);
    const tEnd = t0 + duration + 0.04;
    osc1.stop(tEnd);
    osc2.stop(tEnd);
    osc3.stop(tEnd);

    const tracker = {
      gain: env.gain,
      stopAt: (t) => {
        try {
          osc1.stop(t);
          osc2.stop(t);
          osc3.stop(t);
        } catch {}
      },
    };
    this.activeNodes.add(tracker);
    const tid = setTimeout(() => {
      this.activeNodes.delete(tracker);
      this.activeTimers.delete(tid);
    }, (delaySec + duration + 0.1) * 1000);
    this.activeTimers.add(tid);
  }

  strumChord(midis, { spreadMs = 26, duration = 2.0, volume = 0.26, delaySec = 0 } = {}) {
    if (!midis || midis.length === 0) return;
    const sorted = [...midis].sort((a, b) => a - b);
    const vol = Math.min(0.32, volume * (4 / Math.max(3, sorted.length)));
    sorted.forEach((m, idx) => {
      this.pluckNote(m, {
        delaySec: delaySec + (idx * spreadMs) / 1000,
        duration,
        volume: vol,
        bright: 0.95,
      });
    });
  }

  playInterval(rootMidi, targetMidi, { gapSec = 0.42 } = {}) {
    this.stopPlayback();
    this.pluckNote(rootMidi, { delaySec: 0.02, duration: 1.2, volume: 0.34 });
    this.pluckNote(targetMidi, { delaySec: 0.02 + gapSec, duration: 1.2, volume: 0.34 });
    this.pluckNote(rootMidi, { delaySec: 0.02 + gapSec * 2 + 0.14, duration: 1.5, volume: 0.26 });
    this.pluckNote(targetMidi, { delaySec: 0.02 + gapSec * 2 + 0.14, duration: 1.5, volume: 0.26 });
  }

  playScale(midis, { droneMidi = null, tempoMs = 310, onStep = null } = {}) {
    this.stopPlayback();
    if (!midis || midis.length === 0) return;

    const upDown = [...midis, ...midis.slice(0, -1).reverse()];
    const totalDur = (upDown.length * tempoMs) / 1000 + 0.9;

    if (droneMidi !== null) {
      this._playSoftDrone(droneMidi, totalDur);
    }

    upDown.forEach((m, i) => {
      const delaySec = 0.08 + (i * tempoMs) / 1000;
      this.pluckNote(m, {
        delaySec,
        duration: 0.95,
        volume: i === 0 || i === midis.length - 1 ? 0.35 : 0.29,
        bright: 1.05,
      });
      if (onStep) {
        const tid = setTimeout(() => {
          this.activeTimers.delete(tid);
          onStep(m, i);
        }, delaySec * 1000);
        this.activeTimers.add(tid);
      }
    });
  }

  _playSoftDrone(midi, durationSec) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.02;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t0);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.5, t0); // soft fifth shimmer

    const g2 = ctx.createGain();
    g2.gain.value = 0.18;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.max(320, freq * 2.5);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.16, t0 + 0.35);
    env.gain.setValueAtTime(0.16, t0 + Math.max(0.4, durationSec - 0.5));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

    osc1.connect(filter);
    osc2.connect(g2).connect(filter);
    filter.connect(env).connect(this.bus);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + durationSec + 0.05);
    osc2.stop(t0 + durationSec + 0.05);

    const tracker = {
      gain: env.gain,
      stopAt: (t) => {
        try {
          osc1.stop(t);
          osc2.stop(t);
        } catch {}
      },
    };
    this.activeNodes.add(tracker);
    const tid = setTimeout(() => {
      this.activeNodes.delete(tracker);
      this.activeTimers.delete(tid);
    }, (durationSec + 0.1) * 1000);
    this.activeTimers.add(tid);
  }

  playUiChime(kind = 'select') {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const patterns = {
      select: [{ f: 660, d: 0.08, v: 0.11, t: 0 }],
      correct: [
        { f: 523.25, d: 0.12, v: 0.15, t: 0 },
        { f: 659.25, d: 0.14, v: 0.15, t: 0.08 },
        { f: 783.99, d: 0.24, v: 0.17, t: 0.16 },
      ],
      wrong: [
        { f: 240, d: 0.14, v: 0.14, t: 0 },
        { f: 196, d: 0.2, v: 0.14, t: 0.1 },
      ],
      hint: [
        { f: 587.33, d: 0.14, v: 0.13, t: 0 },
        { f: 880, d: 0.2, v: 0.13, t: 0.09 },
      ],
      victory: [
        { f: 523.25, d: 0.14, v: 0.16, t: 0 },
        { f: 659.25, d: 0.14, v: 0.16, t: 0.09 },
        { f: 783.99, d: 0.14, v: 0.16, t: 0.18 },
        { f: 1046.5, d: 0.42, v: 0.2, t: 0.27 },
      ],
    };
    const notes = patterns[kind] || patterns.select;
    for (const n of notes) {
      const t0 = ctx.currentTime + n.t;
      const osc = ctx.createOscillator();
      osc.type = kind === 'wrong' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.f, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(n.v, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.d);
      osc.connect(gain).connect(this.bus);
      osc.start(t0);
      osc.stop(t0 + n.d + 0.02);
    }
  }
}

export const guitarSynth = new GuitarSynth();
