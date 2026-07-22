'use strict';
/* ============================================================
   NEON RUSH — audio.js
   Procedural WebAudio: SFX + looping synthwave music.
   No audio files. Everything is synthesized.
   ============================================================ */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.enabled = localStorage.getItem('nr_mute') !== '1';
    this.musicTimer = null;
    this.step = 0;
    this.nextNoteTime = 0;
    this._noiseBuf = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 1 : 0;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.master);
      return true;
    } catch (e) {
      return false;
    }
  }

  setEnabled(on) {
    this.enabled = on;
    localStorage.setItem('nr_mute', on ? '0' : '1');
    if (this.master) {
      this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
    }
  }

  get noiseBuf() {
    if (!this._noiseBuf) {
      const len = this.ctx.sampleRate * 1;
      this._noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this._noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return this._noiseBuf;
  }

  /* --- primitives --- */
  tone(freq, dur, { type = 'square', vol = 0.3, slide = 0, attack = 0.005, dest = null, when = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(dest || this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, { vol = 0.3, freq = 1000, q = 1, type = 'lowpass', when = 0, dest = null } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f).connect(g).connect(dest || this.sfxGain);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  /* --- game SFX --- */
  gem(streak = 0) {
    const semis = Math.min(streak, 12);
    const f = 660 * Math.pow(2, semis / 12);
    this.tone(f, 0.12, { type: 'triangle', vol: 0.35, slide: f * 0.5 });
    this.tone(f * 2, 0.08, { type: 'sine', vol: 0.15, when: 0.02 });
  }

  jump() {
    this.tone(220, 0.22, { type: 'square', vol: 0.16, slide: 380 });
  }

  slide() {
    this.noise(0.25, { vol: 0.2, freq: 900, type: 'bandpass', q: 0.8 });
  }

  lane() {
    this.noise(0.08, { vol: 0.12, freq: 2400, type: 'highpass' });
  }

  power() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this.tone(f, 0.16, { type: 'square', vol: 0.2, when: i * 0.06 }));
  }

  shieldPop() {
    this.tone(880, 0.2, { type: 'sine', vol: 0.3, slide: -600 });
    this.noise(0.2, { vol: 0.2, freq: 1800, type: 'highpass' });
  }

  nearMiss() {
    this.noise(0.15, { vol: 0.22, freq: 3000, type: 'highpass' });
    this.tone(1320, 0.1, { type: 'sine', vol: 0.14, when: 0.03 });
  }

  crash() {
    this.noise(0.7, { vol: 0.55, freq: 700, type: 'lowpass', q: 1.2 });
    this.tone(110, 0.6, { type: 'sawtooth', vol: 0.4, slide: -80 });
    this.tone(55, 0.8, { type: 'sine', vol: 0.5, slide: -25 });
  }

  revive() {
    [392, 523, 659, 784, 1047].forEach((f, i) =>
      this.tone(f, 0.2, { type: 'triangle', vol: 0.25, when: i * 0.07 }));
  }

  click() {
    this.tone(700, 0.06, { type: 'square', vol: 0.12, slide: -200 });
  }

  boost() {
    this.tone(140, 0.6, { type: 'sawtooth', vol: 0.25, slide: 500 });
    this.noise(0.5, { vol: 0.2, freq: 1200, type: 'bandpass', q: 0.6 });
  }

  gameOverSting() {
    [330, 262, 220, 165].forEach((f, i) =>
      this.tone(f, 0.35, { type: 'triangle', vol: 0.25, when: i * 0.16 }));
  }

  /* --- music: minimal synthwave loop, lookahead scheduler --- */
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    this.step = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    this.musicTimer = setInterval(() => this._schedule(), 90);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  duckMusic(level = 0.06, back = 2.5) {
    if (!this.ctx) return;
    this.musicGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.1);
    this.musicGain.gain.setTargetAtTime(0.22, this.ctx.currentTime + back, 0.6);
  }

  _schedule() {
    const spb = 60 / 132 / 4; // 132 bpm, 16th notes
    // A minor-ish: bass roots + arpeggio
    const bassPat = [45, 45, 45, 45, 41, 41, 41, 41, 43, 43, 43, 43, 40, 40, 43, 43];
    const arpPat = [69, 72, 76, 79, 76, 72, 69, 72, 77, 74, 72, 74, 79, 76, 74, 72];
    while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
      const s = this.step % 16;
      const when = this.nextNoteTime - this.ctx.currentTime;
      const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
      if (s % 4 === 0) {
        this.tone(midi(bassPat[s] - 12), spb * 3.5, { type: 'sawtooth', vol: 0.34, when, dest: this.musicGain });
      }
      if (this.step % 2 === 0) {
        this.tone(midi(arpPat[s]), spb * 1.6, { type: 'square', vol: 0.12, when, dest: this.musicGain });
      }
      if (s % 8 === 4) { // snare-ish
        this.noise(0.09, { vol: 0.5, freq: 1800, type: 'highpass', when, dest: this.musicGain });
      }
      if (s % 4 === 0) { // kick
        this.tone(120, 0.12, { type: 'sine', vol: 0.9, slide: -80, when, dest: this.musicGain });
      }
      this.nextNoteTime += spb;
      this.step++;
    }
  }
}
