// Web Audio API Synthesizer for Balloon Buck Gallery
// Completely procedural: zero external audio assets required.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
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

    // Create 1-second white noise buffer for pops, hisses, and transients
    const bufferSize = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Cork Rifle Pop ---
  playCorkPop() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Noise burst for cork detachment snap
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

    // 2. Chamber body thump (air compression release)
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

    // 3. Resonant cork chirp ("plop")
    const plop = this.ctx.createOscillator();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(850, now);
    plop.frequency.exponentialRampToValueAtTime(220, now + 0.04);

    const plopGain = this.ctx.createGain();
    plopGain.gain.setValueAtTime(0.5, now);
    plopGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    plop.connect(plopGain);
    plopGain.connect(this.masterGain);

    plop.start(now);
    plop.stop(now + 0.05);
  }

  // --- Loud Balloon Pop ---
  playBalloonPop(isBuck = true) {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // High energy explosive noise snap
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

    // Deep low-end acoustic thump of balloon wall rupturing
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

    // Resonant latex tear ping
    const ping = this.ctx.createOscillator();
    ping.type = 'sawtooth';
    ping.frequency.setValueAtTime(1600, now);
    ping.frequency.exponentialRampToValueAtTime(400, now + 0.05);

    const pingFilter = this.ctx.createBiquadFilter();
    pingFilter.type = 'lowpass';
    pingFilter.frequency.setValueAtTime(2500, now);

    const pingGain = this.ctx.createGain();
    pingGain.gain.setValueAtTime(0.4, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    ping.connect(pingFilter);
    pingFilter.connect(pingGain);
    pingGain.connect(this.masterGain);

    ping.start(now);
    ping.stop(now + 0.07);
  }

  // --- Sad Balloon Deflate Whistle (Doe hit) ---
  playDoeDeflate() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 1.6;

    // Vibrating flutter LFO (simulates rubber nozzle flapping as air rushes out)
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(42, now);
    lfo.frequency.linearRampToValueAtTime(22, now + duration);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(120, now);

    // Deflating whistle oscillator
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

    // Rushing air noise hiss
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1800, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(400, now + duration);
    noiseFilter.Q.setValueAtTime(2.0, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + duration);
  }

  // --- Rubber Squeak ---
  playRubberSqueak() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.08 + Math.random() * 0.04;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const baseFreq = 1900 + Math.random() * 600;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq + (Math.random() - 0.5) * 800, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  // --- Long Shot / Bounding Bonus Chime ---
  playBonusDing() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const freqs = [1046.5, 2093.0]; // C6 & C7 double chime
    freqs.forEach((freq, idx) => {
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

  // --- Round Start Fanfare ---
  playStartFanfare() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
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

  // --- Round Complete / Victory Jingle ---
  playRoundComplete() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const notes = [
      { f: 523.25, d: 0.12 }, // C5
      { f: 659.25, d: 0.12 }, // E5
      { f: 783.99, d: 0.12 }, // G5
      { f: 1046.5, d: 0.35 }, // C6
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

  // --- Countdown Tick (under 10s) ---
  playTick() {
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

  // --- Fail Buzzer (Eliminated) ---
  playEliminatedBuzzer() {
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

  // --- Looping Procedural Woodland Ambience ---
  startWoodlandAmbience() {
    this.ensureContext();
    if (!this.ctx || this.isAmbienceRunning) return;
    this.isAmbienceRunning = true;

    // 1. Soft wind through pine trees (gentle filtered noise breeze)
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = this.noiseBuffer;
    windSource.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(380, this.ctx.currentTime);
    windFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

    // Slow LFO for rustling wind swells
    const windLFO = this.ctx.createOscillator();
    windLFO.frequency.setValueAtTime(0.12, this.ctx.currentTime);
    const windLFOGain = this.ctx.createGain();
    windLFOGain.gain.setValueAtTime(160, this.ctx.currentTime);
    windLFO.connect(windLFOGain);
    windLFOGain.connect(windFilter.frequency);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.065, this.ctx.currentTime);

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.masterGain);

    windLFO.start();
    windSource.start();

    // 2. Intermittent subtle distant bird chirps
    const scheduleNextBird = () => {
      if (!this.isAmbienceRunning || !this.ctx) return;
      const delay = 4.5 + Math.random() * 5.5;
      setTimeout(() => {
        if (!this.isAmbienceRunning || !this.ctx) return;
        this._playDistantBirdChirp();
        scheduleNextBird();
      }, delay * 1000);
    };
    scheduleNextBird();
  }

  _playDistantBirdChirp() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const now = this.ctx.currentTime;
    const baseFreq = 2600 + Math.random() * 1200;
    const chirpCount = 1 + Math.floor(Math.random() * 3);

    for (let c = 0; c < chirpCount; c++) {
      const t = now + c * 0.12;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 600, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(baseFreq - 200, t + 0.08);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.025, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.09);
    }
  }

  // --- Wounded Buck Air Hiss + Squeak ---
  playWoundHiss() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.38;

    // Rushing escaping air hiss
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

    // High rubber pinch squeak
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2100, now);
    osc.frequency.linearRampToValueAtTime(1300, now + 0.12);

    const oscFilter = this.ctx.createBiquadFilter();
    oscFilter.type = 'lowpass';
    oscFilter.frequency.setValueAtTime(2800, now);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(oscFilter);
    oscFilter.connect(oscGain);
    oscGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  // --- Deep Multi-Formant Grizzly Bear Roar ---
  playBearRoar() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 1.45;

    // Dual detuned low sawtooths: ~68 -> 46 Hz with gentle growl swell
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';

    osc1.frequency.setValueAtTime(68, now);
    osc1.frequency.linearRampToValueAtTime(76, now + 0.3);
    osc1.frequency.exponentialRampToValueAtTime(46, now + duration);

    osc2.frequency.setValueAtTime(64, now);
    osc2.frequency.linearRampToValueAtTime(71, now + 0.3);
    osc2.frequency.exponentialRampToValueAtTime(43, now + duration);

    // ~26 Hz guttural vocal-cord AM/FM rasp
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(26, now);
    lfo.frequency.linearRampToValueAtTime(18, now + duration);

    const lfoGainFM = this.ctx.createGain();
    lfoGainFM.gain.setValueAtTime(28, now);
    lfo.connect(lfoGainFM);
    lfoGainFM.connect(osc1.frequency);
    lfoGainFM.connect(osc2.frequency);

    // Formant-filtered throat resonance
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, now);
    filter.frequency.linearRampToValueAtTime(820, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(190, now + duration);
    filter.Q.setValueAtTime(3.6, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.75, now + 0.1);
    gain.gain.setValueAtTime(0.7, now + duration - 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    lfo.start(now);
    osc1.start(now);
    osc2.start(now);
    lfo.stop(now + duration);
    osc1.stop(now + duration);
    osc2.stop(now + duration);

    // Bandpass throat-air roar noise
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(520, now);
    noiseFilter.frequency.linearRampToValueAtTime(720, now + 0.3);
    noiseFilter.frequency.exponentialRampToValueAtTime(260, now + duration);
    noiseFilter.Q.setValueAtTime(2.2, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.35, now + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.95);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + duration);

    // Deep sub-bass chest rumble
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(48, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + duration);

    const subFilter = this.ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(110, now);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.55, now + 0.12);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    sub.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.masterGain);

    sub.start(now);
    sub.stop(now + duration);
  }

  // --- Heavy Bear Attack Swipe / Maul Crash ---
  playBearAttack() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Violent swipe rush
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1400, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(160, now + 0.45);
    noiseFilter.Q.setValueAtTime(2.0, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.9, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.52);

    // 2. Heavy thud / crash impact
    const sub = this.ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.55);

    const subFilter = this.ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(320, now);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(1.0, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    sub.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.masterGain);

    sub.start(now);
    sub.stop(now + 0.58);
  }

  // --- Gorilla Chest-Pounding: 5-6 Rapid Hollow Cupped-Hand Chest Thumps ---
  playGorillaChestBeat() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const thumps = 6;

    for (let i = 0; i < thumps; i++) {
      const t = now + i * 0.092; // ~92ms apart (within 85-100ms)

      // Hollow cupped-hand drop: 175 -> 85 Hz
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

      // Snappy low-mid bandpass slap noise
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, t);
      filter.Q.setValueAtTime(2.8, t);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, t);
      noiseGain.gain.linearRampToValueAtTime(0.48, t + 0.006);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      noise.start(t);
      noise.stop(t + 0.05);
    }
  }

  // --- Gorilla Bark-Bellow & Roar with Chest-Beat Lead-in ---
  playGorillaRoar() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Chest-beat lead-in: 2 rapid cupped thumps
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.06);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.7, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.075);
    }

    // 2. Fierce guttural primate bark-bellow
    const roarStart = now + 0.18;
    const roarDuration = 1.15;

    // Formant-filtered sawtooth: 125 -> 220 -> 92 Hz
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, roarStart);
    osc.frequency.linearRampToValueAtTime(220, roarStart + 0.28);
    osc.frequency.exponentialRampToValueAtTime(92, roarStart + roarDuration);

    // 36 Hz vocal-fold flutter
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(36, roarStart);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(28, roarStart);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Formant filter (open oral primate cavity)
    const formant = this.ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(850, roarStart);
    formant.frequency.linearRampToValueAtTime(1150, roarStart + 0.25);
    formant.frequency.exponentialRampToValueAtTime(650, roarStart + roarDuration);
    formant.Q.setValueAtTime(3.2, roarStart);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, roarStart);
    gain.gain.linearRampToValueAtTime(0.85, roarStart + 0.08);
    gain.gain.setValueAtTime(0.75, roarStart + roarDuration - 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, roarStart + roarDuration);

    osc.connect(formant);
    formant.connect(gain);
    gain.connect(this.masterGain);

    lfo.start(roarStart);
    osc.start(roarStart);
    lfo.stop(roarStart + roarDuration);
    osc.stop(roarStart + roarDuration);

    // Breathy aggressive hoot-scream noise
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1100, roarStart);
    noiseFilter.frequency.linearRampToValueAtTime(1450, roarStart + 0.25);
    noiseFilter.frequency.exponentialRampToValueAtTime(700, roarStart + roarDuration);
    noiseFilter.Q.setValueAtTime(2.2, roarStart);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, roarStart);
    noiseGain.gain.linearRampToValueAtTime(0.38, roarStart + 0.08);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, roarStart + roarDuration * 0.85);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    noise.start(roarStart);
    noise.stop(roarStart + roarDuration);
  }

  // --- Gorilla Attack: Bark-Bellow + Heavy Ground-Pound Slam ---
  playGorillaAttack() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Primate roar burst
    this.playGorillaRoar();

    // Heavy ground-pound slam impact
    const slamStart = now + 0.22;
    const slamDuration = 0.6;

    // Low-frequency boom (180 -> 32 Hz)
    const boom = this.ctx.createOscillator();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(180, slamStart);
    boom.frequency.exponentialRampToValueAtTime(32, slamStart + slamDuration);

    const boomFilter = this.ctx.createBiquadFilter();
    boomFilter.type = 'lowpass';
    boomFilter.frequency.setValueAtTime(280, slamStart);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.001, slamStart);
    boomGain.gain.linearRampToValueAtTime(1.1, slamStart + 0.015);
    boomGain.gain.exponentialRampToValueAtTime(0.001, slamStart + slamDuration);

    boom.connect(boomFilter);
    boomFilter.connect(boomGain);
    boomGain.connect(this.masterGain);

    boom.start(slamStart);
    boom.stop(slamStart + slamDuration);

    // Massive ground-slap noise transient
    const slap = this.ctx.createBufferSource();
    slap.buffer = this.noiseBuffer;

    const slapFilter = this.ctx.createBiquadFilter();
    slapFilter.type = 'bandpass';
    slapFilter.frequency.setValueAtTime(320, slamStart);
    slapFilter.Q.setValueAtTime(1.6, slamStart);

    const slapGain = this.ctx.createGain();
    slapGain.gain.setValueAtTime(0.001, slamStart);
    slapGain.gain.linearRampToValueAtTime(0.9, slamStart + 0.01);
    slapGain.gain.exponentialRampToValueAtTime(0.001, slamStart + 0.28);

    slap.connect(slapFilter);
    slapFilter.connect(slapGain);
    slapGain.connect(this.masterGain);

    slap.start(slamStart);
    slap.stop(slamStart + 0.3);
  }

  // --- Yeti Roar: Haunting Dual-Layer Monster Bellow with Multi-Tap Canyon Echo ---
  playYetiRoar() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 1.7;

    // Echo bus connecting to dry master and multi-tap canyon echo lines
    const echoBus = this.ctx.createGain();
    echoBus.gain.setValueAtTime(0.85, now);
    echoBus.connect(this.masterGain);

    // Multi-tap canyon echo: 190ms & 390ms decaying echoes
    const delay1 = this.ctx.createDelay();
    delay1.delayTime.setValueAtTime(0.19, now);
    const delay1Gain = this.ctx.createGain();
    delay1Gain.gain.setValueAtTime(0.36, now);
    delay1Gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 1.8);

    const fb1 = this.ctx.createGain();
    fb1.gain.setValueAtTime(0.24, now);

    echoBus.connect(delay1);
    delay1.connect(delay1Gain);
    delay1Gain.connect(this.masterGain);
    delay1.connect(fb1);
    fb1.connect(delay1);

    const delay2 = this.ctx.createDelay();
    delay2.delayTime.setValueAtTime(0.39, now);
    const delay2Gain = this.ctx.createGain();
    delay2Gain.gain.setValueAtTime(0.26, now);
    delay2Gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 2.2);

    const fb2 = this.ctx.createGain();
    fb2.gain.setValueAtTime(0.18, now);

    echoBus.connect(delay2);
    delay2.connect(delay2Gain);
    delay2Gain.connect(this.masterGain);
    delay2.connect(fb2);
    fb2.connect(delay2);

    // Layer A: Deep rumbling sub-growl (52 -> 74 -> 40 Hz)
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(52, now);
    subOsc.frequency.linearRampToValueAtTime(74, now + 0.45);
    subOsc.frequency.exponentialRampToValueAtTime(40, now + duration);

    const subFilter = this.ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(260, now);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.8, now + 0.12);
    subGain.gain.setValueAtTime(0.75, now + duration - 0.35);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    subOsc.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(echoBus);

    subOsc.start(now);
    subOsc.stop(now + duration);

    // Layer B: Resonant high howling alpine shriek (440 -> 660 -> 260 Hz)
    const howlOsc = this.ctx.createOscillator();
    howlOsc.type = 'sawtooth';
    howlOsc.frequency.setValueAtTime(440, now);
    howlOsc.frequency.linearRampToValueAtTime(660, now + 0.45);
    howlOsc.frequency.exponentialRampToValueAtTime(260, now + duration);

    // Formant bandpass filter for howling resonance
    const howlFilter = this.ctx.createBiquadFilter();
    howlFilter.type = 'bandpass';
    howlFilter.frequency.setValueAtTime(700, now);
    howlFilter.frequency.linearRampToValueAtTime(950, now + 0.45);
    howlFilter.frequency.exponentialRampToValueAtTime(480, now + duration);
    howlFilter.Q.setValueAtTime(3.5, now);

    const howlGain = this.ctx.createGain();
    howlGain.gain.setValueAtTime(0.001, now);
    howlGain.gain.linearRampToValueAtTime(0.55, now + 0.15);
    howlGain.gain.setValueAtTime(0.5, now + duration - 0.4);
    howlGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    howlOsc.connect(howlFilter);
    howlFilter.connect(howlGain);
    howlGain.connect(echoBus);

    howlOsc.start(now);
    howlOsc.stop(now + duration);

    // Icy wind howl noise
    const wind = this.ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(1600, now);
    windFilter.frequency.linearRampToValueAtTime(2400, now + 0.4);
    windFilter.frequency.exponentialRampToValueAtTime(800, now + duration);
    windFilter.Q.setValueAtTime(3.0, now);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.001, now);
    windGain.gain.linearRampToValueAtTime(0.32, now + 0.15);
    windGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.9);

    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(echoBus);

    wind.start(now);
    wind.stop(now + duration);
  }

  // --- Yeti Attack: Glacial Stomp + Blizzard Crash ---
  playYetiAttack() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Howling roar burst
    this.playYetiRoar();

    // 1. Heavy glacial stomp (140 -> 25 Hz)
    const stomp = this.ctx.createOscillator();
    stomp.type = 'sawtooth';
    stomp.frequency.setValueAtTime(140, now + 0.15);
    stomp.frequency.exponentialRampToValueAtTime(25, now + 0.7);

    const stompFilter = this.ctx.createBiquadFilter();
    stompFilter.type = 'lowpass';
    stompFilter.frequency.setValueAtTime(300, now + 0.15);

    const stompGain = this.ctx.createGain();
    stompGain.gain.setValueAtTime(0.001, now + 0.15);
    stompGain.gain.linearRampToValueAtTime(1.1, now + 0.17);
    stompGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    stomp.connect(stompFilter);
    stompFilter.connect(stompGain);
    stompGain.connect(this.masterGain);

    stomp.start(now + 0.15);
    stomp.stop(now + 0.72);

    // 2. Cracking ice transient snaps
    [0.15, 0.18, 0.23].forEach((snapT) => {
      const snap = this.ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;

      const snapFilter = this.ctx.createBiquadFilter();
      snapFilter.type = 'bandpass';
      snapFilter.frequency.setValueAtTime(2800, now + snapT);
      snapFilter.Q.setValueAtTime(4.5, now + snapT);

      const snapGain = this.ctx.createGain();
      snapGain.gain.setValueAtTime(0.001, now + snapT);
      snapGain.gain.linearRampToValueAtTime(0.45, now + snapT + 0.005);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + snapT + 0.04);

      snap.connect(snapFilter);
      snapFilter.connect(snapGain);
      snapGain.connect(this.masterGain);

      snap.start(now + snapT);
      snap.stop(now + snapT + 0.045);
    });

    // 3. Blizzard crash rushing wind swell
    const blizzard = this.ctx.createBufferSource();
    blizzard.buffer = this.noiseBuffer;

    const blizzardFilter = this.ctx.createBiquadFilter();
    blizzardFilter.type = 'bandpass';
    blizzardFilter.frequency.setValueAtTime(1800, now + 0.15);
    blizzardFilter.frequency.exponentialRampToValueAtTime(320, now + 0.8);
    blizzardFilter.Q.setValueAtTime(1.8, now + 0.15);

    const blizzardGain = this.ctx.createGain();
    blizzardGain.gain.setValueAtTime(0.001, now + 0.15);
    blizzardGain.gain.linearRampToValueAtTime(0.85, now + 0.22);
    blizzardGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    blizzard.connect(blizzardFilter);
    blizzardFilter.connect(blizzardGain);
    blizzardGain.connect(this.masterGain);

    blizzard.start(now + 0.15);
    blizzard.stop(now + 0.88);
  }

  // --- Dispatch Helpers for Biome Boss Audio ---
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

  // --- Subtle Deer Snort (when startled) ---
  playDeerSnort() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    for (let p = 0; p < 2; p++) {
      const t = now + p * 0.08;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050 + p * 150, t);
      filter.Q.setValueAtTime(3.2, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noise.start(t);
      noise.stop(t + 0.065);
    }
  }
}

export const sound = new SoundEngine();
