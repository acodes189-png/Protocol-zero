const MUSIC_PROFILES = {
  RECRUIT: {
    bpm: 95,
    filterBase: 1450,
    filterBoost: 2400,
    lobbyFilter: 260,
    filterQ: 1.1,
    bassType: 'triangle',
    bassDrive: false,
    bassNotes: [
      [73.42, 0, 73.42, 0, 87.31, 0, 98.0, 0, 110.0, 0, 98.0, 0, 87.31, 0, 73.42, 0],
      [73.42, 0, 73.42, 0, 130.81, 0, 110.0, 0, 98.0, 0, 87.31, 0, 98.0, 0, 110.0, 0],
    ],
    arpNotes: [293.66, 0, 0, 349.23, 0, 0, 440.0, 0, 0, 0, 329.63, 0, 261.63, 0, 0, 0],
    kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [0, 0, 0.35, 0, 0.45, 0, 0.35, 0, 0, 0, 0.35, 0, 0.45, 0, 0.35, 0],
  },
  VETERAN: {
    bpm: 122,
    filterBase: 1750,
    filterBoost: 2800,
    lobbyFilter: 260,
    filterQ: 1.5,
    bassType: 'sawtooth',
    bassDrive: false,
    bassNotes: [
      [73.42, 73.42, 146.83, 73.42, 73.42, 73.42, 87.31, 73.42, 98.0, 98.0, 196.0, 98.0, 87.31, 87.31, 110.0, 98.0],
      [73.42, 73.42, 146.83, 73.42, 58.27, 58.27, 116.54, 58.27, 65.41, 65.41, 130.81, 65.41, 55.0, 55.0, 110.0, 65.41],
    ],
    arpNotes: [293.66, 0, 0, 349.23, 0, 0, 440.0, 0, 293.66, 0, 261.63, 0, 349.23, 0, 392.0, 0],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [0.3, 0, 0.65, 0, 0.35, 0, 0.65, 0, 0.3, 0, 0.65, 0, 0.35, 0, 0.75, 0.35],
  },
  NIGHTMARE: {
    bpm: 148,
    filterBase: 2150,
    filterBoost: 3400,
    lobbyFilter: 260,
    filterQ: 2.1,
    bassType: 'sawtooth',
    bassDrive: true,
    bassNotes: [
      [73.42, 73.42, 77.78, 73.42, 92.5, 73.42, 77.78, 73.42, 73.42, 73.42, 110.0, 92.5, 77.78, 73.42, 65.41, 77.78],
      [73.42, 73.42, 146.83, 77.78, 92.5, 92.5, 98.0, 92.5, 58.27, 58.27, 116.54, 77.78, 73.42, 65.41, 77.78, 92.5],
    ],
    arpNotes: [293.66, 311.13, 369.99, 440.0, 466.16, 440.0, 369.99, 311.13, 293.66, 369.99, 440.0, 523.25, 466.16, 369.99, 311.13, 277.18],
    kickSteps: [1, 0, 0.85, 0, 1, 0, 0.8, 0, 1, 0, 0.85, 0, 1, 0.7, 0.85, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0.35, 0, 0, 0, 0, 1, 0, 0, 0.45],
    hatSteps: [0.55, 0.3, 0.85, 0.35, 0.55, 0.3, 0.85, 0.4, 0.55, 0.3, 0.85, 0.35, 0.55, 0.45, 0.9, 0.5],
  },
};

class ProceduralAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;

    // Dynamic Background Music Synthesizer state
    this.musicGain = null;
    this.musicFilter = null;
    this.musicDrive = null;
    this.musicBaseVolume = 0.18;
    this.musicDuckVolume = 0.055;
    this.musicMuted = false;
    this.musicDifficulty = 'VETERAN';
    this.musicState = 'lobby'; // 'lobby' | 'paused' | 'combat' | 'ended'
    this.intensityBoost = false;

    this._musicTimer = null;
    this.nextNoteTime = 0;
    this.currentStep = 0;
    this.barCount = 0;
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

      // Dedicated music bus kept balanced (~0.18) so SFX remain crisp
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : this.musicBaseVolume;

      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 260;
      this.musicFilter.Q.value = 1.2;

      this.musicDrive = this.ctx.createWaveShaper();
      this.musicDrive.curve = this._makeDistortionCurve(20);
      this.musicDrive.oversample = '2x';

      this.musicDrive.connect(this.musicFilter);
      this.musicFilter.connect(this.musicGain);
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this._startMusicScheduler();
        this._updateMusicMixTargets();
      }).catch(() => {});
    } else {
      this._startMusicScheduler();
      this._updateMusicMixTargets();
    }
  }

  _makeDistortionCurve(amount = 20) {
    const samples = 256;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  isMusicEnabled() {
    return !this.musicMuted;
  }

  toggleMusicMute() {
    this.musicMuted = !this.musicMuted;
    this._updateMusicMixTargets(0.08);
    return !this.musicMuted;
  }

  setMusicDifficulty(diffId) {
    if (!MUSIC_PROFILES[diffId] || this.musicDifficulty === diffId) return;
    this.musicDifficulty = diffId;
    this._updateMusicMixTargets(0.25);
  }

  setMusicContext(state, intensityBoost = false) {
    const nextBoost = !!intensityBoost;
    if (this.musicState === state && this.intensityBoost === nextBoost) return;
    this.musicState = state;
    this.intensityBoost = nextBoost;
    this._updateMusicMixTargets(state === 'ended' ? 0.45 : 0.25);
  }

  resetMusicSequence() {
    this.currentStep = 0;
    this.barCount = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
  }

  _getProfile() {
    return MUSIC_PROFILES[this.musicDifficulty] || MUSIC_PROFILES.VETERAN;
  }

  _getEffectiveBpm() {
    const p = this._getProfile();
    const boost = this.musicState === 'combat' && this.intensityBoost ? 8 : 0;
    return p.bpm + boost;
  }

  _rampParam(param, target, duration = 0.25, exponential = false) {
    if (!this.ctx || !param) return;
    const now = this.ctx.currentTime;
    if (this.ctx.state !== 'running') {
      param.value = target;
      return;
    }
    param.cancelScheduledValues(now);
    const current = exponential ? Math.max(20, param.value) : param.value;
    param.setValueAtTime(current, now);
    if (exponential) {
      param.exponentialRampToValueAtTime(Math.max(20, target), now + duration);
    } else {
      param.linearRampToValueAtTime(target, now + duration);
    }
  }

  _updateMusicMixTargets(rampDur = 0.25) {
    if (!this.ctx || !this.musicGain || !this.musicFilter) return;
    const p = this._getProfile();

    let targetVol = this.musicBaseVolume;
    let targetCutoff = p.lobbyFilter;
    let targetQ = 1.1;

    if (this.musicState === 'combat') {
      targetCutoff = this.intensityBoost ? p.filterBoost : p.filterBase;
      targetQ = this.intensityBoost ? Math.min(2.8, p.filterQ + 0.7) : p.filterQ;
    } else if (this.musicState === 'ended') {
      targetVol = this.musicDuckVolume;
      targetCutoff = p.lobbyFilter;
      targetQ = 0.9;
    }

    if (this.musicMuted) {
      targetVol = 0;
    }

    this._rampParam(this.musicGain.gain, targetVol, rampDur, false);
    this._rampParam(this.musicFilter.frequency, targetCutoff, rampDur, true);
    this._rampParam(this.musicFilter.Q, targetQ, rampDur, false);
  }

  _startMusicScheduler() {
    if (!this.ctx || this._musicTimer !== null) return;
    this.nextNoteTime = this.ctx.currentTime + 0.04;
    this._musicTimer = setInterval(() => this._schedulerTick(), 25);
  }

  _schedulerTick() {
    if (!this._ready() || !this.musicGain) return;
    const scheduleAheadTime = 0.12;
    const now = this.ctx.currentTime;

    // Snap forward cleanly after browser tab pause/throttle so queued notes never burst
    if (this.nextNoteTime < now - 0.15) {
      this.nextNoteTime = now + 0.02;
    }

    while (this.nextNoteTime < now + scheduleAheadTime) {
      this._scheduleStep(this.currentStep, this.barCount, this.nextNoteTime);
      const secPer16th = 60.0 / this._getEffectiveBpm() / 4.0;
      this.nextNoteTime += secPer16th;
      this.currentStep = (this.currentStep + 1) % 16;
      if (this.currentStep === 0) {
        this.barCount++;
      }
    }
  }

  _scheduleStep(step, bar, time) {
    // Even if muted at musicGain=0, keep beat phase advancing silently if desired, or skip node allocation for zero CPU
    if (this.musicMuted) return;

    const p = this._getProfile();
    const secPer16th = 60.0 / this._getEffectiveBpm() / 4.0;
    const barIdx = bar % p.bassNotes.length;

    if (this.musicState !== 'combat') {
      // Lobby / Paused / Post-Match: sparse sustained ambient bass drone only (muffled through 260 Hz low-pass)
      if (step === 0 || step === 8) {
        const droneFreq = p.bassNotes[barIdx][step] || 73.42;
        this._scheduleMusicTone(time, droneFreq, secPer16th * 7.6, 0.42, 'triangle', false, 0.045);
        this._scheduleMusicTone(time, droneFreq * 0.5, secPer16th * 7.6, 0.34, 'sine', false, 0.05);
      }
      return;
    }

    // Active Combat Layers:
    // 1. Bassline / Pulse
    const bassFreq = p.bassNotes[barIdx][step];
    if (bassFreq > 0) {
      const dur = this.musicDifficulty === 'RECRUIT' ? secPer16th * 1.85 : secPer16th * 0.88;
      const bassPeak = this.musicDifficulty === 'NIGHTMARE' ? 0.34 : this.musicDifficulty === 'VETERAN' ? 0.38 : 0.44;
      this._scheduleMusicTone(time, bassFreq, dur, bassPeak, p.bassType, p.bassDrive, 0.008);
      if (step % 4 === 0) {
        this._scheduleMusicTone(time, bassFreq * 0.5, dur * 1.15, 0.28, 'sine', false, 0.008);
      }
    }

    // 2. Percussion (Kick, Snare, Hi-Hat)
    const kickAmt = p.kickSteps[step];
    if (kickAmt > 0) {
      this._scheduleMusicKick(time, kickAmt);
    }
    const snareAmt = p.snareSteps[step];
    if (snareAmt > 0) {
      this._scheduleMusicSnare(time, snareAmt);
    }
    const hatAmt = p.hatSteps[step];
    if (hatAmt > 0) {
      this._scheduleMusicHat(time, hatAmt);
    }

    // 3. Synth Arpeggio / Mid-Range Stabs
    const arpFreq = p.arpNotes[step];
    if (arpFreq > 0) {
      if (this.musicDifficulty === 'RECRUIT') {
        this._scheduleMusicTone(time, arpFreq, secPer16th * 3.1, 0.2, 'triangle', false, 0.015);
      } else if (this.musicDifficulty === 'VETERAN') {
        this._scheduleMusicTone(time, arpFreq, secPer16th * 1.4, 0.16, 'square', false, 0.006);
        this._scheduleMusicTone(time, arpFreq * 1.004, secPer16th * 1.4, 0.12, 'sawtooth', false, 0.006);
      } else {
        // Nightmare dissonant Phrygian arpeggio + fifth/tritone undertone
        this._scheduleMusicTone(time, arpFreq, secPer16th * 0.82, 0.17, 'sawtooth', false, 0.004);
        if (step % 4 === 0) {
          this._scheduleMusicTone(time, arpFreq * 0.5, secPer16th * 1.3, 0.14, 'square', false, 0.005);
        }
      }
    }
  }

  _scheduleMusicTone(startTime, freq, duration, peakGain, oscType = 'triangle', useDrive = false, attack = 0.008) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const safeAttack = Math.min(attack, duration * 0.35);

    osc.type = oscType;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + safeAttack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(useDrive ? this.musicDrive : this.musicFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }

  _scheduleMusicKick(startTime, strength = 1.0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const dur = 0.15;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + dur);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.62 * strength, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.015);
  }

  _scheduleMusicSnare(startTime, strength = 1.0) {
    if (!this.noiseBuffer) return;
    const dur = 0.11;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, startTime);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.28 * strength, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(startTime);
    src.stop(startTime + dur + 0.015);
  }

  _scheduleMusicHat(startTime, strength = 0.5) {
    if (!this.noiseBuffer) return;
    const dur = 0.042;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5800, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.16 * strength, startTime + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(startTime);
    src.stop(startTime + dur + 0.015);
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

  playSpinTick() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this._sweepOsc(now, 'triangle', 1650, 620, 0.028, 0.15);
    this._noiseBurst(now, 0.015, 2800, 'highpass', 0.06);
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
