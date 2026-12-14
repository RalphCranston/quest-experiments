// Web Audio API Sound Engine for Balloon Buck Gallery
// Combines real ElevenLabs MP3 recordings (in public/audio/) with procedural synth fallbacks.

const AUDIO_FILES = [
  'pistol_shot',
  'balloon_pop',
  'doe_deflate',
  'rubber_squeak',
  'deer_snort',
  'bonus_ding',
  'round_start',
  'round_complete',
  'countdown_tick',
  'penalty_buzzer',
  'bear_roar',
  'bear_attack',
  'gorilla_roar',
  'gorilla_attack',
  'yeti_roar',
  'yeti_attack',
  'ambience_temperate',
  'ambience_tropical',
  'ambience_mountain',
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;

    this.audioBuffers = new Map();
    this.loadingPromises = new Map();

    this.activeBiome = 'temperate';
    this.currentAmbienceSource = null;
    this.currentAmbienceGain = null;
    this.isAmbienceRunning = false;
    this.proceduralAmbienceActive = false;
    this.proceduralWindSource = null;
    this.proceduralWindGain = null;

    // Pre-bind public methods
    this.init = this.init.bind(this);
    this.ensureContext = this.ensureContext.bind(this);
    this.setBiomeAmbience = this.setBiomeAmbience.bind(this);
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    if (typeof window === 'undefined') return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Create 1-second white noise buffer for procedural fallback pops and transients
    const bufferSize = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Preload all 20 ElevenLabs MP3 audio assets
    this._preloadAllAudio();
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _preloadAllAudio() {
    if (typeof window === 'undefined' || typeof fetch === 'undefined' || !this.ctx) return;

    AUDIO_FILES.forEach((name) => {
      if (this.audioBuffers.has(name) || this.loadingPromises.has(name)) return;

      const p = fetch(`./audio/${name}.mp3`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${name}.mp3`);
          return res.arrayBuffer();
        })
        .then((arrayBuffer) => this.ctx.decodeAudioData(arrayBuffer))
        .then((decodedBuffer) => {
          this.audioBuffers.set(name, decodedBuffer);
          // If ambience buffer loaded and is currently active biome, start or upgrade it
          if (
            name === `ambience_${this.activeBiome}` &&
            this.isAmbienceRunning &&
            !this.currentAmbienceSource
          ) {
            this._startAmbienceTrack(this.activeBiome, 0.28, 1.0);
          }
        })
        .catch((err) => {
          console.warn(`[SoundEngine] Could not load ./audio/${name}.mp3, using procedural fallback:`, err.message);
        });

      this.loadingPromises.set(name, p);
    });
  }

  playSample(name, { volume = 1.0, playbackRate = 1.0, loop = false } = {}) {
    this.ensureContext();
    if (!this.ctx) return false;

    const buffer = this.audioBuffers.get(name);
    if (!buffer) {
      // Buffer not yet decoded; trigger preload if needed
      if (!this.loadingPromises.has(name)) {
        this._preloadAllAudio();
      }
      return false;
    }

    try {
      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(playbackRate, now);
      source.loop = loop;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);

      source.connect(gain);
      gain.connect(this.masterGain);

      if (!loop) {
        source.onended = () => {
          try {
            source.disconnect();
            gain.disconnect();
          } catch (_) {}
        };
      }

      source.start(now);
      return { source, gain };
    } catch (e) {
      console.warn(`[SoundEngine] playSample("${name}") error:`, e);
      return false;
    }
  }

  // --- Looping Biome Ambience Crossfade (Temperate / Tropical / Mountain) ---
  setBiomeAmbience(biome = 'temperate') {
    if (biome !== 'temperate' && biome !== 'tropical' && biome !== 'mountain') {
      biome = 'temperate';
    }

    const previousBiome = this.activeBiome;
    this.activeBiome = biome;
    this.ensureContext();
    if (!this.ctx) return;

    // If already playing this biome track, nothing to do
    if (this.currentAmbienceSource && previousBiome === biome && this.isAmbienceRunning) {
      return;
    }

    const fadeDuration = 1.2;
    const targetGain = 0.28;

    // 1. Smoothly fade out and dispose previous ambience loop
    if (this.currentAmbienceGain && this.currentAmbienceSource) {
      const oldGain = this.currentAmbienceGain;
      const oldSource = this.currentAmbienceSource;
      const now = this.ctx.currentTime;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0.001, now + fadeDuration);
        setTimeout(() => {
          try {
            oldSource.stop();
            oldSource.disconnect();
            oldGain.disconnect();
          } catch (_) {}
        }, fadeDuration * 1000 + 50);
      } catch (_) {}
      this.currentAmbienceGain = null;
      this.currentAmbienceSource = null;
    }

    // 2. Start the new biome track
    this._startAmbienceTrack(biome, targetGain, fadeDuration);
  }

  _startAmbienceTrack(biome, targetGain = 0.28, fadeDuration = 1.2) {
    if (!this.ctx) return;
    this.isAmbienceRunning = true;

    const sampleName = `ambience_${biome}`;
    const buffer = this.audioBuffers.get(sampleName);

    if (buffer) {
      try {
        if (this.proceduralAmbienceActive) {
          try {
            if (this.proceduralWindSource) {
              this.proceduralWindSource.stop();
              this.proceduralWindSource.disconnect();
            }
            if (this.proceduralWindGain) {
              this.proceduralWindGain.disconnect();
            }
          } catch (_) {}
          this.proceduralWindSource = null;
          this.proceduralWindGain = null;
          this.proceduralAmbienceActive = false;
        }

        const now = this.ctx.currentTime;
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(targetGain, now + fadeDuration);

        source.connect(gain);
        gain.connect(this.masterGain);

        source.start(now);
        this.currentAmbienceSource = source;
        this.currentAmbienceGain = gain;
      } catch (e) {
        console.warn(`[SoundEngine] Failed to start ambience for ${biome}:`, e);
      }
    } else {
      // Buffer not yet ready; start subtle procedural breeze while it decodes
      if (!this.proceduralAmbienceActive) {
        this._startProceduralWoodlandAmbience();
      }
    }
  }

  startWoodlandAmbience() {
    this.setBiomeAmbience(this.activeBiome || 'temperate');
  }

  // --- 1. Cork Rifle Pop (pistol_shot.mp3 with playbackRate 0.96 - 1.04) ---
  playCorkPop() {
    const rate = 0.96 + Math.random() * 0.08;
    if (this.playSample('pistol_shot', { volume: 0.95, playbackRate: rate })) {
      return;
    }
    this._synthCorkPop();
  }

  // --- 2. Balloon Pop (balloon_pop.mp3) ---
  playBalloonPop(isBuck = true) {
    const rate = isBuck ? 1.0 : 1.08;
    if (this.playSample('balloon_pop', { volume: 1.1, playbackRate: rate })) {
      return;
    }
    this._synthBalloonPop(isBuck);
  }

  // --- 3. Wounded Hit Feedback (subtle rubber squeak instead of hiss) ---
  playWoundHiss() {
    const rate = 0.85 + Math.random() * 0.12;
    if (this.playSample('rubber_squeak', { volume: 0.45, playbackRate: rate })) {
      return;
    }
    this._synthRubberSqueak();
  }

  // --- 4. Sad Balloon Deflate (doe_deflate.mp3) ---
  playDoeDeflate() {
    if (this.playSample('doe_deflate', { volume: 0.9 })) {
      return;
    }
    this._synthDoeDeflate();
  }

  // --- 5. Rubber Squeak (rubber_squeak.mp3) ---
  playRubberSqueak() {
    const rate = 0.94 + Math.random() * 0.12;
    if (this.playSample('rubber_squeak', { volume: 0.75, playbackRate: rate })) {
      return;
    }
    this._synthRubberSqueak();
  }

  // --- 6. Deer Snort (deer_snort.mp3) ---
  playDeerSnort() {
    if (this.playSample('deer_snort', { volume: 0.85 })) {
      return;
    }
    this._synthDeerSnort();
  }

  // --- 7. Bonus Ding (bonus_ding.mp3) ---
  playBonusDing() {
    if (this.playSample('bonus_ding', { volume: 0.85 })) {
      return;
    }
    this._synthBonusDing();
  }

  // --- 8. Round Start Fanfare (round_start.mp3) ---
  playStartFanfare() {
    if (this.playSample('round_start', { volume: 0.95 })) {
      return;
    }
    this._synthStartFanfare();
  }

  playRoundStart() {
    this.playStartFanfare();
  }

  // --- 9. Round Complete (round_complete.mp3) ---
  playRoundComplete() {
    if (this.playSample('round_complete', { volume: 0.95 })) {
      return;
    }
    this._synthRoundComplete();
  }

  // --- 10. Countdown Tick (countdown_tick.mp3) ---
  playTick() {
    if (this.playSample('countdown_tick', { volume: 0.75 })) {
      return;
    }
    this._synthTick();
  }

  playCountdownTick() {
    this.playTick();
  }

  // --- 11. Penalty Buzzer (penalty_buzzer.mp3) ---
  playEliminatedBuzzer() {
    if (this.playSample('penalty_buzzer', { volume: 0.95 })) {
      return;
    }
    this._synthEliminatedBuzzer();
  }

  playPenaltyBuzzer() {
    this.playEliminatedBuzzer();
  }

  // --- 12. Bear Roar (bear_roar.mp3) ---
  playBearRoar() {
    if (this.playSample('bear_roar', { volume: 1.0 })) {
      return;
    }
    this._synthBearRoar();
  }

  // --- 13. Bear Attack (bear_attack.mp3) ---
  playBearAttack() {
    if (this.playSample('bear_attack', { volume: 1.1 })) {
      return;
    }
    this._synthBearAttack();
  }

  // --- 14. Gorilla Roar & Chest Beat (gorilla_roar.mp3) ---
  playGorillaRoar() {
    if (this.playSample('gorilla_roar', { volume: 1.0 })) {
      return;
    }
    this._synthGorillaRoar();
  }

  playGorillaChestBeat() {
    if (this.playSample('gorilla_roar', { volume: 0.85, playbackRate: 1.06 })) {
      return;
    }
    this._synthGorillaChestBeat();
  }

  // --- 15. Gorilla Attack (gorilla_attack.mp3) ---
  playGorillaAttack() {
    if (this.playSample('gorilla_attack', { volume: 1.1 })) {
      return;
    }
    this._synthGorillaAttack();
  }

  // --- 16. Yeti Roar (yeti_roar.mp3) ---
  playYetiRoar() {
    if (this.playSample('yeti_roar', { volume: 1.0 })) {
      return;
    }
    this._synthYetiRoar();
  }

  // --- 17. Yeti Attack (yeti_attack.mp3) ---
  playYetiAttack() {
    if (this.playSample('yeti_attack', { volume: 1.1 })) {
      return;
    }
    this._synthYetiAttack();
  }

  // --- Boss Dispatch Helpers ---
  playBossRoar(kind = 'bear') {
    if (kind === 'gorilla') {
      this.playGorillaRoar();
    } else if (kind === 'yeti') {
      this.playYetiRoar();
    } else {
      this.playBearRoar();
    }
  }

  playBossAttack(kind = 'bear') {
    if (kind === 'gorilla') {
      this.playGorillaAttack();
    } else if (kind === 'yeti') {
      this.playYetiAttack();
    } else {
      this.playBearAttack();
    }
  }

  // =========================================================================
  // PROCEDURAL WEB AUDIO FALLBACK SYNTHESIZERS (Used if MP3s are loading/offline)
  // =========================================================================

  _synthCorkPop() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1200, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(300, now + 0.08);
    noiseFilter.Q.setValueAtTime(3.5, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.9, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.08);

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.8, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  _synthBalloonPop(isBuck = true) {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(650, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(1.2, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.15);

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isBuck ? 240 : 280, now);
    sub.frequency.exponentialRampToValueAtTime(35, now + 0.16);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(1.0, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    sub.connect(subGain);
    subGain.connect(this.masterGain);

    sub.start(now);
    sub.stop(now + 0.17);
  }

  _synthDoeDeflate() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 1.6;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(42, now);
    lfo.frequency.linearRampToValueAtTime(22, now + duration);

    const whistle = this.ctx.createOscillator();
    whistle.type = 'sawtooth';
    whistle.frequency.setValueAtTime(1450, now);
    whistle.frequency.exponentialRampToValueAtTime(110, now + duration);

    lfo.connect(whistle.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.7, now + 0.05);
    gain.gain.setValueAtTime(0.6, now + duration - 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    whistle.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    lfo.start(now);
    whistle.start(now);
    lfo.stop(now + duration);
    whistle.stop(now + duration);
  }

  _synthRubberSqueak() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.09;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const baseFreq = 2000;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq + 400, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  _synthBonusDing() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [1046.5, 2093.0].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.3, now + idx * 0.06 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.6);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.65);
    });
  }

  _synthStartFanfare() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const startTime = now + i * 0.1;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.35, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + 0.5);
    });
  }

  _synthRoundComplete() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, d: 0.12 },
      { f: 659.25, d: 0.12 },
      { f: 783.99, d: 0.12 },
      { f: 1046.5, d: 0.35 },
    ];
    let t = now;
    notes.forEach((n) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.4, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + n.d + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + n.d + 0.25);
      t += n.d;
    });
  }

  _synthTick() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.025);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.03);
  }

  _synthEliminatedBuzzer() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(80, now + 0.6);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.65);
  }

  _synthWoundHiss() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.38;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1900, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(650, now + duration);
    noiseFilter.Q.setValueAtTime(2.2, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.42, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + duration);
  }

  _synthBearRoar() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 1.45;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(68, now);
    osc.frequency.linearRampToValueAtTime(76, now + 0.3);
    osc.frequency.exponentialRampToValueAtTime(46, now + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, now);
    filter.frequency.linearRampToValueAtTime(820, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(190, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.75, now + 0.1);
    gain.gain.setValueAtTime(0.7, now + duration - 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  _synthBearAttack() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1400, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(160, now + 0.45);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.9, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.52);
  }

  _synthGorillaChestBeat() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.092;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.065);

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.001, t);
      oscGain.gain.linearRampToValueAtTime(0.75, t + 0.008);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

      osc.connect(oscGain);
      oscGain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  _synthGorillaRoar() {
    this._synthGorillaChestBeat();
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.2;
    const duration = 1.0;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(92, now + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.85, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  _synthGorillaAttack() {
    this._synthGorillaRoar();
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.2;
    const boom = this.ctx.createOscillator();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(180, now);
    boom.frequency.exponentialRampToValueAtTime(32, now + 0.55);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(1.0, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    boom.connect(boomGain);
    boomGain.connect(this.masterGain);

    boom.start(now);
    boom.stop(now + 0.58);
  }

  _synthYetiRoar() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 1.6;

    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(52, now);
    subOsc.frequency.linearRampToValueAtTime(74, now + 0.4);
    subOsc.frequency.exponentialRampToValueAtTime(40, now + duration);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.8, now + 0.1);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);

    subOsc.start(now);
    subOsc.stop(now + duration);
  }

  _synthYetiAttack() {
    this._synthYetiRoar();
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.15;
    const stomp = this.ctx.createOscillator();
    stomp.type = 'sawtooth';
    stomp.frequency.setValueAtTime(140, now);
    stomp.frequency.exponentialRampToValueAtTime(25, now + 0.65);

    const stompGain = this.ctx.createGain();
    stompGain.gain.setValueAtTime(1.1, now);
    stompGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    stomp.connect(stompGain);
    stompGain.connect(this.masterGain);

    stomp.start(now);
    stomp.stop(now + 0.68);
  }

  _synthDeerSnort() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(3.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.09);
  }

  _startProceduralWoodlandAmbience() {
    if (!this.ctx || this.proceduralAmbienceActive) return;
    this.proceduralAmbienceActive = true;

    try {
      const windSource = this.ctx.createBufferSource();
      windSource.buffer = this.noiseBuffer;
      windSource.loop = true;

      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(380, this.ctx.currentTime);
      windFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

      const windGain = this.ctx.createGain();
      windGain.gain.setValueAtTime(0.05, this.ctx.currentTime);

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this.masterGain);

      windSource.start();
      this.proceduralWindSource = windSource;
      this.proceduralWindGain = windGain;
    } catch (_) {}
  }
}

export const sound = new SoundEngine();
