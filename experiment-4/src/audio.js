// Web Audio API Sound Engine for Timberline Shooting Gallery
// Combines real ElevenLabs MP3 recordings (14 files in public/audio/) with procedural Web Audio fallbacks.

const AUDIO_FILES = [
  'pistol_shot',
  'round_start',
  'round_complete',
  'countdown_tick',
  'penalty_buzzer',
  'bonus_ding',
  'ambience_temperate',
  'ambience_mountain',
  'ambience_tropical',
  'temperate_forest',
  'mountain_forest',
  'buck_death',
  'ibex_death',
  'boar_death',
  'bunny_death',
  'hare_death',
  'frog_death',
  'hawk_death',
  'marmot_death',
  'monkey_death',
  'snake_death',
  'bear_death',
  'gorilla_death',
  'bear_roar',
  'bear_attack',
  'yeti_roar',
  'yeti_attack',
  'gorilla_roar',
  'gorilla_attack',
  'gold_animal',
  'gold_win',
  'wood_crack',
  'wood_shatter',
  'wood_clatter',
  'hinge_popup',
  'track_rumble',
  'bonus_rain',
  'bonus_thunder',
  'frog_croak',
  'bonus_blizzard',
  'hare_hop',
  'bonus_jungle_sun',
  'squirrel_death',
  'jungle',
  'bullet_hitting_metal',
  'light_bulb_explode',
  'underwater_gunshot',
  'underwater_ambience',
  'underwater_wood_crack',
  'underwater_explosion',
  'shark_death',
  'underwater_kraken',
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
    this.ambienceBaseGain = 0.88;
    this.abyssAmbienceBaseGain = 0.76;
    this.ambienceLevel = 'normal';

    this.weatherMode = 'none';
    this.weatherSource = null;
    this.weatherGain = null;
    this.lastCroakTime = 0;
    this.lastHareHopTime = 0;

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
    this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    const bufferSize = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this._preloadAllAudio();
  }

  _getAmbienceKey(biome = 'temperate') {
    if (biome === 'underwater') return 'underwater_ambience';
    if (biome === 'jungle') return 'jungle';
    if (biome === 'mountain') return 'mountain_forest';
    return 'temperate_forest';
  }

  _getAmbienceBuffer(biome = 'temperate') {
    if (biome === 'underwater') {
      return this.audioBuffers.get('underwater_ambience') || null;
    }
    if (biome === 'jungle') {
      return (
        this.audioBuffers.get('jungle') ||
        this.audioBuffers.get('ambience_tropical') ||
        this.audioBuffers.get('bonus_jungle_sun') ||
        null
      );
    }
    if (biome === 'mountain') {
      return this.audioBuffers.get('mountain_forest') || this.audioBuffers.get('ambience_mountain') || null;
    }
    return this.audioBuffers.get('temperate_forest') || this.audioBuffers.get('ambience_temperate') || null;
  }

  ensureContext() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          if (this.isAmbienceRunning && this.weatherMode === 'none') {
            if (!this.currentAmbienceSource) {
              this._startAmbienceTrack(this.activeBiome, this._getAmbienceGain(false), 0.8);
            } else if (this.currentAmbienceGain) {
              const now = this.ctx.currentTime;
              this.currentAmbienceGain.gain.cancelScheduledValues(now);
              this.currentAmbienceGain.gain.setValueAtTime(this._getAmbienceGain(false), now);
            }
          }
        })
        .catch(() => {});
    }
  }

  _preloadAllAudio() {
    if (typeof window === 'undefined' || typeof fetch === 'undefined' || !this.ctx) return;

    AUDIO_FILES.forEach((name) => {
      if (this.audioBuffers.has(name) || this.loadingPromises.has(name)) return;

      const p = fetch(`./audio/${name}.mp3`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((buf) => this.ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.audioBuffers.set(name, decoded);
          const expectedKey = this._getAmbienceKey(this.activeBiome);
          if (
            (name === expectedKey || name === `ambience_${this.activeBiome}`) &&
            this.isAmbienceRunning &&
            (!this.currentAmbienceSource || this.proceduralAmbienceActive)
          ) {
            this._startAmbienceTrack(
              this.activeBiome,
              this.weatherMode === 'none'
                ? this._getAmbienceGain(false)
                : this.weatherMode === 'abyss'
                  ? this._getAmbienceGain(true)
                  : 0.05,
              0.8
            );
          }
        })
        .catch(() => {
          // Silent fallback to procedural Web Audio synths
        });

      this.loadingPromises.set(name, p);
    });
  }

  playSample(name, { volume = 1.0, playbackRate = 1.0, loop = false } = {}) {
    this.ensureContext();
    if (!this.ctx) return false;

    const buffer = this.audioBuffers.get(name);
    if (!buffer) return false;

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
    } catch (_) {
      return false;
    }
  }

  setBiomeAmbience(biome = 'temperate') {
    if (biome !== 'mountain' && biome !== 'jungle' && biome !== 'underwater') biome = 'temperate';
    const prev = this.activeBiome;
    this.activeBiome = biome;
    this.ensureContext();
    if (!this.ctx) return;

    if (this.currentAmbienceSource && prev === biome && this.isAmbienceRunning) return;

    const fadeDuration = 1.1;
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

    this._startAmbienceTrack(biome, this.weatherMode === 'none' ? this._getAmbienceGain(false) : 0.05, fadeDuration);
  }

  _getAmbienceGain(isAbyss = false) {
    const mult = this.ambienceLevel === 'mute' ? 0.0 : this.ambienceLevel === 'loud' ? 1.2 : 1.0;
    const base = isAbyss ? this.abyssAmbienceBaseGain : this.ambienceBaseGain;
    return Math.min(1.15, Math.max(0.0, base * mult));
  }

  setAmbienceLevel(level = 'normal') {
    if (level !== 'normal' && level !== 'loud' && level !== 'mute') level = 'normal';
    this.ambienceLevel = level;
    if (this.ctx && this.currentAmbienceGain) {
      const target =
        this.weatherMode === 'none'
          ? this._getAmbienceGain(false)
          : this.weatherMode === 'abyss'
            ? this._getAmbienceGain(true)
            : level === 'mute'
              ? 0.0
              : 0.04;
      const now = this.ctx.currentTime;
      try {
        this.currentAmbienceGain.gain.cancelScheduledValues(now);
        this.currentAmbienceGain.gain.setValueAtTime(this.currentAmbienceGain.gain.value, now);
        this.currentAmbienceGain.gain.linearRampToValueAtTime(target, now + 0.25);
      } catch (_) {}
    }
    return this.ambienceLevel;
  }

  cycleAmbienceLevel() {
    const next =
      this.ambienceLevel === 'normal'
        ? 'loud'
        : this.ambienceLevel === 'loud'
          ? 'mute'
          : 'normal';
    return this.setAmbienceLevel(next);
  }

  getAmbienceLevelLabel() {
    return this.ambienceLevel === 'loud'
      ? 'LOUD'
      : this.ambienceLevel === 'mute'
        ? 'MUTE'
        : 'NORMAL';
  }

  _startAmbienceTrack(biome = 'temperate', targetGain = this._getAmbienceGain(false), fadeDuration = 1.0) {
    if (!this.ctx) return;
    this.isAmbienceRunning = true;

    const buffer = this._getAmbienceBuffer(biome);
    if (buffer) {
      if (this.proceduralAmbienceActive) {
        try {
          if (this.proceduralWindSource) {
            this.proceduralWindSource.stop();
            this.proceduralWindSource.disconnect();
          }
          if (this.proceduralWindGain) this.proceduralWindGain.disconnect();
        } catch (_) {}
        this.proceduralWindSource = null;
        this.proceduralWindGain = null;
        this.proceduralAmbienceActive = false;
      }

      try {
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
      } catch (_) {}
    } else if (!this.proceduralAmbienceActive) {
      this._startProceduralWoodlandAmbience();
    }
  }

  // --- Gameplay Sound Effects ---
  playPistolShot() {
    if (this.activeBiome === 'underwater') {
      const rate = 0.95 + Math.random() * 0.10;
      if (this.playSample('underwater_gunshot', { volume: 0.95, playbackRate: rate })) return;
    }
    const rate = 0.96 + Math.random() * 0.08;
    if (this.playSample('pistol_shot', { volume: 0.92, playbackRate: rate })) return;
    this._synthPistolShot();
  }

  playUziShot() {
    if (this.activeBiome === 'underwater') {
      const rate = 1.24 + Math.random() * 0.16;
      if (this.playSample('underwater_gunshot', { volume: 0.62, playbackRate: rate })) return;
    }
    const rate = 1.32 + Math.random() * 0.16;
    if (this.playSample('pistol_shot', { volume: 0.56, playbackRate: rate })) return;
    this._synthUziShot();
  }

  playThunderclap() {
    const rate = 0.94 + Math.random() * 0.12;
    if (this.playSample('bonus_thunder', { volume: 1.0, playbackRate: rate })) return;
    this._synthThunderclap();
  }

  playFrogCroak() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastCroakTime < 550) return;
    this.lastCroakTime = now;
    const rate = 0.85 + Math.random() * 0.40;
    this.playSample('frog_croak', { volume: 0.50, playbackRate: rate });
  }

  playHareHop() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastHareHopTime < 450) return;
    this.lastHareHopTime = now;
    const rate = 0.90 + Math.random() * 0.28;
    this.playSample('hare_hop', { volume: 0.50, playbackRate: rate });
  }

  startWeatherAudio(mode = 'storm') {
    this.ensureContext();
    if (!this.ctx) return;
    if (this.weatherMode === mode && this.weatherSource) return;

    this.stopWeatherAudio(true);
    this.weatherMode = mode;
    if (mode === 'abyss') {
      const abyssGain = this._getAmbienceGain(true);
      if (!this.currentAmbienceSource) {
        this._startAmbienceTrack('underwater', abyssGain, 0.8);
      } else if (this.currentAmbienceGain) {
        const now = this.ctx.currentTime;
        try {
          this.currentAmbienceGain.gain.cancelScheduledValues(now);
          this.currentAmbienceGain.gain.setValueAtTime(this.currentAmbienceGain.gain.value, now);
          this.currentAmbienceGain.gain.linearRampToValueAtTime(abyssGain, now + 0.6);
        } catch (_) {}
      }
      return;
    }
    if (mode !== 'storm' && mode !== 'blizzard' && mode !== 'sunsteam') {
      this.weatherMode = 'none';
      return;
    }

    // Duck regular biome bed while intense bonus weather track plays
    if (this.currentAmbienceGain) {
      const now = this.ctx.currentTime;
      try {
        this.currentAmbienceGain.gain.cancelScheduledValues(now);
        this.currentAmbienceGain.gain.setValueAtTime(this.currentAmbienceGain.gain.value, now);
        this.currentAmbienceGain.gain.linearRampToValueAtTime(0.04, now + 0.6);
      } catch (_) {}
    }

    const sampleKey =
      mode === 'storm' ? 'bonus_rain' : mode === 'blizzard' ? 'bonus_blizzard' : 'bonus_jungle_sun';
    const buffer = this.audioBuffers.get(sampleKey);
    const now = this.ctx.currentTime;

    try {
      if (buffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.52, now + 0.8);
        src.connect(g);
        g.connect(this.masterGain);
        src.start(now);
        this.weatherSource = src;
        this.weatherGain = g;
      } else if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(
          mode === 'storm' ? 1400 : mode === 'blizzard' ? 480 : 2400,
          now
        );
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(mode === 'sunsteam' ? 0.08 : 0.18, now + 0.8);
        src.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        src.start(now);
        this.weatherSource = src;
        this.weatherGain = g;
      }
    } catch (_) {}
  }

  stopWeatherAudio(skipAmbienceRestore = false) {
    this.weatherMode = 'none';
    if (this.ctx && this.weatherSource && this.weatherGain) {
      const oldSrc = this.weatherSource;
      const oldGain = this.weatherGain;
      this.weatherSource = null;
      this.weatherGain = null;
      const now = this.ctx.currentTime;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0.001, now + 0.45);
        setTimeout(() => {
          try {
            oldSrc.stop();
            oldSrc.disconnect();
            oldGain.disconnect();
          } catch (_) {}
        }, 500);
      } catch (_) {}
    }
    if (!skipAmbienceRestore && this.ctx && this.currentAmbienceGain) {
      const now = this.ctx.currentTime;
      try {
        this.currentAmbienceGain.gain.cancelScheduledValues(now);
        this.currentAmbienceGain.gain.setValueAtTime(this.currentAmbienceGain.gain.value, now);
        this.currentAmbienceGain.gain.linearRampToValueAtTime(this._getAmbienceGain(false), now + 0.7);
      } catch (_) {}
    }
  }

  playAnimalDeath(kind) {
    const rate = 0.95 + Math.random() * 0.10;
    if (kind === 'buck' || kind === 'doe') {
      return this.playSample('buck_death', { volume: 0.92, playbackRate: rate });
    }
    if (kind === 'ibex_male' || kind === 'ibex_female') {
      return this.playSample('ibex_death', { volume: 0.92, playbackRate: rate });
    }
    if (kind === 'boar_male' || kind === 'boar_female') {
      return this.playSample('boar_death', { volume: 0.92, playbackRate: rate });
    }
    if (kind === 'rabbit') {
      return this.playSample('bunny_death', { volume: 0.88, playbackRate: rate });
    }
    if (kind === 'squirrel') {
      return this.playSample('squirrel_death', { volume: 0.90, playbackRate: rate });
    }
    if (kind === 'shark') {
      return this.playSample('shark_death', { volume: 0.96, playbackRate: rate });
    }
    if (kind === 'kraken') {
      return this.playSample('underwater_kraken', { volume: 1.0, playbackRate: 0.92 + Math.random() * 0.08 });
    }
    if (kind === 'crab' || kind === 'eel' || kind === 'barracuda' || kind === 'jellyfish' || kind === 'anglerfish') {
      return false;
    }
    if (kind === 'snow_hare') {
      return this.playSample('hare_death', { volume: 0.75, playbackRate: rate });
    }
    if (kind === 'frog') {
      return this.playSample('frog_death', { volume: 0.65, playbackRate: 0.92 + Math.random() * 0.16 });
    }
    if (kind === 'hawk') {
      return this.playSample('hawk_death', { volume: 0.88, playbackRate: rate });
    }
    if (kind === 'marmot') {
      return this.playSample('marmot_death', { volume: 0.88, playbackRate: rate });
    }
    if (kind === 'monkey') {
      return this.playSample('monkey_death', { volume: 0.90, playbackRate: rate });
    }
    if (kind === 'snake') {
      return this.playSample('snake_death', { volume: 0.90, playbackRate: rate });
    }
    if (kind === 'bear') {
      return this.playSample('bear_death', { volume: 1.0, playbackRate: rate });
    }
    if (kind === 'yeti') {
      return this.playSample('bear_death', { volume: 1.0, playbackRate: 0.78 + Math.random() * 0.06 });
    }
    if (kind === 'gorilla') {
      return this.playSample('gorilla_death', { volume: 1.0, playbackRate: rate });
    }
    return false;
  }

  playCorkPop() {
    this.playPistolShot();
  }

  playUnderwaterWoodCrack(volume = 1.0, rate = 0.94 + Math.random() * 0.14) {
    if (this.playSample('underwater_wood_crack', { volume, playbackRate: rate })) return true;
    if (this.playSample('wood_crack', { volume: volume * 0.85, playbackRate: rate })) return true;
    this._synthWoodCrack();
    return false;
  }

  playWoodCrack() {
    const rate = 0.94 + Math.random() * 0.14;
    if (this.activeBiome === 'underwater') {
      this.playUnderwaterWoodCrack(0.95, rate);
      return;
    }
    if (this.playSample('wood_crack', { volume: 0.95, playbackRate: rate })) return;
    this._synthWoodCrack();
  }

  playWoodShatter() {
    const rate = 0.95 + Math.random() * 0.10;
    if (this.activeBiome === 'underwater') {
      this.playUnderwaterWoodCrack(1.0, rate * 0.94);
      return;
    }
    if (this.playSample('wood_shatter', { volume: 1.0, playbackRate: rate })) return;
    this._synthWoodShatter();
  }

  playMetalHit() {
    const rate = 0.92 + Math.random() * 0.16;
    if (this.playSample('bullet_hitting_metal', { volume: 0.92, playbackRate: rate })) return;
    this._synthTone(1480, 0.09, 0.22);
  }

  playBulbExplode() {
    const rate = 0.94 + Math.random() * 0.12;
    if (this.playSample('light_bulb_explode', { volume: 0.95, playbackRate: rate })) return;
    this._synthWoodShatter();
  }

  playUnderwaterExplosion() {
    const rate = 0.94 + Math.random() * 0.12;
    if (this.playSample('underwater_explosion', { volume: 1.0, playbackRate: rate })) return;
    this._synthBearRoar();
  }

  playWoodClatter() {
    if (this.activeBiome === 'underwater') return;
    const rate = 0.92 + Math.random() * 0.16;
    if (this.playSample('wood_clatter', { volume: 0.78, playbackRate: rate })) return;
    this._synthWoodClatter();
  }

  playHingePopup() {
    const rate = 0.94 + Math.random() * 0.12;
    if (this.playSample('hinge_popup', { volume: 0.72, playbackRate: rate })) return;
    this._synthHingePopup();
  }

  playTrackRumble() {
    const rate = 0.95 + Math.random() * 0.10;
    if (this.playSample('track_rumble', { volume: 0.65, playbackRate: rate })) return;
    this._synthTrackRumble();
  }

  playBonusDing() {
    if (this.playSample('bonus_ding', { volume: 0.82 })) return;
    this._synthTone(1174.6, 0.35, 0.25);
  }

  playRoundStart() {
    if (this.playSample('round_start', { volume: 0.95 })) return;
    this._synthTone(523.25, 0.4, 0.3);
  }

  playStartFanfare() {
    this.playRoundStart();
  }

  playRoundComplete() {
    if (this.playSample('round_complete', { volume: 0.95 })) return;
    this._synthTone(784.0, 0.6, 0.35);
  }

  playCountdownTick() {
    if (this.playSample('countdown_tick', { volume: 0.75 })) return;
    this._synthTone(920, 0.04, 0.18);
  }

  playTick() {
    this.playCountdownTick();
  }

  playPenaltyBuzzer() {
    if (this.playSample('penalty_buzzer', { volume: 0.95 })) return;
    this._synthBuzzer();
  }

  playEliminatedBuzzer() {
    this.playPenaltyBuzzer();
  }

  playBearRoar() {
    if (this.playSample('bear_roar', { volume: 1.0 })) return;
    this._synthBearRoar();
  }

  playBearAttack() {
    if (this.playSample('bear_attack', { volume: 1.1 })) return;
    this._synthBearRoar();
  }

  playYetiRoar() {
    if (this.playSample('yeti_roar', { volume: 1.0 })) return;
    this._synthBearRoar();
  }

  playYetiAttack() {
    if (this.playSample('yeti_attack', { volume: 1.1 })) return;
    this._synthBearRoar();
  }

  playGorillaRoar() {
    if (this.playSample('gorilla_roar', { volume: 1.0 })) return;
    this._synthBearRoar();
  }

  playGorillaAttack() {
    if (this.playSample('gorilla_attack', { volume: 1.1 })) return;
    this._synthBearRoar();
  }

  playGoldAnimal() {
    if (this.playSample('gold_animal', { volume: 1.0 })) return;
    this._synthTone(1046.5, 0.45, 0.3);
  }

  playGoldWin() {
    if (this.playSample('gold_win', { volume: 1.0 })) return;
    this._synthTone(1318.5, 0.65, 0.35);
  }

  playKrakenRoar() {
    if (this.playSample('underwater_kraken', { volume: 1.0 })) return;
    this._synthBearRoar();
  }

  playKrakenAttack() {
    if (this.playSample('underwater_kraken', { volume: 1.08, playbackRate: 0.88 })) return;
    this._synthBearRoar();
  }

  playBossRoar(kind = 'bear') {
    if (kind === 'yeti') this.playYetiRoar();
    else if (kind === 'gorilla') this.playGorillaRoar();
    else if (kind === 'kraken') this.playKrakenRoar();
    else this.playBearRoar();
  }

  playBossAttack(kind = 'bear') {
    if (kind === 'yeti') this.playYetiAttack();
    else if (kind === 'gorilla') this.playGorillaAttack();
    else if (kind === 'kraken') this.playKrakenAttack();
    else this.playBearAttack();
  }

  // --- Procedural Web Audio Fallbacks ---
  _synthUziShot() {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.05);
  }

  _synthThunderclap() {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 1.5);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 1.65);
  }

  _synthPistolShot() {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.09);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.onended = () => {
      try {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch (_) {}
    };
    noise.start(now);
    noise.stop(now + 0.1);
  }

  _synthWoodCrack() {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  _synthWoodShatter() {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.035;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 + i * 450, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.7, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(t);
      noise.stop(t + 0.15);
    }
  }

  _synthWoodClatter() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0.0, 0.09, 0.21, 0.34].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(420 - idx * 45, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.04);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22 / (idx + 1), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }

  _synthHingePopup() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(680, now + 0.035);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  _synthTrackRumble() {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.36);
  }

  _synthTone(freq, dur, vol) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _synthBuzzer() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(80, now + 0.5);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  _synthBearRoar() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(68, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 1.1);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.12);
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
      windFilter.frequency.setValueAtTime(340, this.ctx.currentTime);
      const windGain = this.ctx.createGain();
      windGain.gain.setValueAtTime(0.035, this.ctx.currentTime);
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
