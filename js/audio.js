class ProceduralAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.42;
      this.master.connect(this.ctx.destination);
      this.noiseBuffer = this._createNoiseBuffer(1.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _ready() {
    return this.ctx && this.ctx.state === 'running';
  }

  playShot(weaponId = 'PULSE_RIFLE', distanceScale = 1.0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const vol = Math.max(0.08, Math.min(1.0, distanceScale));

    if (weaponId === 'PLASMA_SHOTGUN') {
      this._noiseBurst(now, 0.22, 1100, 'lowpass', 0.48 * vol);
      this._sweepOsc(now, 'sawtooth', 190, 46, 0.2, 0.42 * vol);
      this._sweepOsc(now, 'triangle', 420, 90, 0.12, 0.25 * vol);
    } else if (weaponId === 'PIERCING_RAILGUN') {
      this._sweepOsc(now, 'sawtooth', 1450, 140, 0.28, 0.35 * vol);
      this._sweepOsc(now, 'square', 2200, 320, 0.16, 0.22 * vol);
      this._noiseBurst(now, 0.18, 2400, 'bandpass', 0.26 * vol);
    } else if (weaponId === 'RAPID_RIFLE') {
      this._sweepOsc(now, 'square', 920, 260, 0.07, 0.18 * vol);
      this._noiseBurst(now, 0.045, 2800, 'highpass', 0.12 * vol);
    } else {
      // PULSE_RIFLE
      this._sweepOsc(now, 'sawtooth', 780, 210, 0.095, 0.24 * vol);
      this._noiseBurst(now, 0.055, 2200, 'bandpass', 0.14 * vol);
    }
  }

  playEnemyShot() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._sweepOsc(now, 'sine', 520, 160, 0.18, 0.2);
    this._sweepOsc(now, 'triangle', 740, 220, 0.14, 0.12);
  }

  playHitMarker(isCrit = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (isCrit) {
      this._sweepOsc(now, 'triangle', 1750, 1180, 0.06, 0.28);
      this._sweepOsc(now + 0.025, 'sine', 2200, 1600, 0.06, 0.22);
    } else {
      this._sweepOsc(now, 'triangle', 1350, 820, 0.045, 0.22);
    }
  }

  playExplosion(big = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = big ? 0.55 : 0.32;
    this._noiseBurst(now, dur, big ? 480 : 720, 'lowpass', big ? 0.52 : 0.35);
    this._sweepOsc(now, 'sine', big ? 115 : 150, 32, dur, big ? 0.48 : 0.3);
  }

  playDash() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(350, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(500, now + 0.22);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now);
    src.stop(now + 0.25);
  }

  playReload(complete = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (complete) {
      this._sweepOsc(now, 'square', 620, 960, 0.05, 0.16);
      this._sweepOsc(now + 0.055, 'triangle', 980, 1320, 0.06, 0.18);
    } else {
      this._sweepOsc(now, 'square', 460, 240, 0.05, 0.15);
      this._noiseBurst(now, 0.04, 1800, 'highpass', 0.1);
    }
  }

  playRevive() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.07;
      this._sweepOsc(t, 'sine', freq, freq * 1.02, 0.22, 0.22);
    });
  }

  playDowned() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._sweepOsc(now, 'sawtooth', 320, 95, 0.42, 0.26);
  }

  playPickup() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._sweepOsc(now, 'triangle', 587, 880, 0.1, 0.22);
    this._sweepOsc(now + 0.08, 'triangle', 880, 1174, 0.16, 0.22);
  }

  playPlayerHit() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._sweepOsc(now, 'sawtooth', 160, 65, 0.14, 0.28);
    this._noiseBurst(now, 0.09, 600, 'lowpass', 0.2);
  }

  playRadioBeep(isTick = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (isTick) {
      this._sweepOsc(now, 'sine', 1320, 1280, 0.02, 0.035);
    } else {
      this._sweepOsc(now, 'sine', 960, 1420, 0.06, 0.14);
      this._sweepOsc(now + 0.07, 'sine', 1420, 1180, 0.07, 0.12);
    }
  }

  _sweepOsc(startTime, type, startFreq, endFreq, duration, volume) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  _noiseBurst(startTime, duration, freq, filterType, volume) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }
}

export const audio = new ProceduralAudio();
