// Wisp & the Hollow — audio.js
// All audio is procedural WebAudio: no audio files, no external assets.
// An exploration pad plays everywhere; a pulsing combat layer fades in
// when an enemy aggros or the boss is active (see main.js / updateFx).
// Every SFX is an oscillator / filtered-noise burst shaped in code.

export const AU = {
  ctx: null,
  master: null,
  muted: false,
  padGain: null,
  combatGain: null,

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const C = new (window.AudioContext || window.webkitAudioContext)();
      this.ctx = C;
      this.master = C.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(C.destination);

      // Exploration pad: two detuned triangles through a low-pass filter.
      const g = C.createGain();
      g.gain.value = 0.05;
      const f = C.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 600;
      [196, 246.9, 293.7].forEach((fr, i) => {
        const o = C.createOscillator();
        o.type = 'triangle';
        o.frequency.value = fr;
        o.detune.value = i * 4 - 4;
        o.connect(f);
        o.start();
      });
      f.connect(g);
      g.connect(this.master);
      this.padGain = g;
      const lfo = C.createOscillator();
      lfo.frequency.value = 0.07;
      const lg = C.createGain();
      lg.gain.value = 0.02;
      lfo.connect(lg);
      lg.connect(g.gain);
      lfo.start();

      // Combat layer: pulsing bass, silent until a threat appears.
      const cg = C.createGain();
      cg.gain.value = 0;
      const o2 = C.createOscillator();
      o2.type = 'sawtooth';
      o2.frequency.value = 55;
      const f2 = C.createBiquadFilter();
      f2.type = 'lowpass';
      f2.frequency.value = 220;
      o2.connect(f2);
      f2.connect(cg);
      cg.connect(this.master);
      o2.start();
      const pl = C.createOscillator();
      pl.frequency.value = 2.2;
      const pg = C.createGain();
      pg.gain.value = 0.018;
      pl.connect(pg);
      pg.connect(cg.gain);
      pl.start();
      this.combatGain = cg;
    } catch (e) {
      /* Audio unavailable — the game plays silently. */
    }
  },

  setCombat(on) {
    if (!this.ctx || !this.combatGain) return;
    const t = this.ctx.currentTime;
    this.combatGain.gain.cancelScheduledValues(t);
    this.combatGain.gain.linearRampToValueAtTime(on ? 0.5 : 0, t + 0.6);
  },

  tone(fr, fr2, dur, type, vol, when) {
    if (!this.ctx || this.muted) return;
    const C = this.ctx;
    const t = C.currentTime + (when || 0);
    const o = C.createOscillator();
    const g = C.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(fr, t);
    if (fr2) o.frequency.exponentialRampToValueAtTime(Math.max(20, fr2), t + dur);
    g.gain.setValueAtTime(vol || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  },

  noise(dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    const C = this.ctx;
    const t = C.currentTime;
    const len = Math.floor(C.sampleRate * dur);
    const buf = C.createBuffer(1, len, C.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = C.createBufferSource();
    s.buffer = buf;
    const f = C.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq || 900;
    const g = C.createGain();
    g.gain.value = vol || 0.2;
    s.connect(f);
    f.connect(g);
    g.connect(this.master);
    s.start(t);
  },

  sfx: {
    jump()   { AU.tone(280, 560, 0.14, 'square', 0.10); },
    djump()  { AU.tone(420, 840, 0.16, 'square', 0.12); AU.tone(840, 1200, 0.12, 'sine', 0.08, 0.03); },
    land()   { AU.noise(0.07, 0.10, 300); },
    swing()  { AU.noise(0.12, 0.16, 1400); },
    shoot()  { AU.tone(880, 320, 0.14, 'square', 0.10); },
    hit()    { AU.noise(0.09, 0.2, 500); AU.tone(160, 70, 0.1, 'square', 0.14); },
    die()    { AU.tone(300, 60, 0.25, 'square', 0.12); AU.noise(0.15, 0.12, 700); },
    pickup() { AU.tone(660, 0, 0.09, 'sine', 0.14); AU.tone(990, 0, 0.16, 'sine', 0.14, 0.08); },
    hurt()   { AU.tone(220, 90, 0.22, 'sawtooth', 0.16); },
    dash()   { AU.noise(0.14, 0.10, 2000); },
    crate()  { AU.noise(0.12, 0.2, 400); AU.tone(120, 60, 0.1, 'square', 0.1); },
    roar()   {
      if (!AU.ctx || AU.muted) return;
      AU.tone(70, 45, 0.9, 'sawtooth', 0.3);
      AU.tone(95, 55, 0.9, 'square', 0.18, 0.05);
      AU.noise(0.7, 0.14, 240);
    },
    click()  { AU.tone(700, 0, 0.05, 'square', 0.08); },
    unlock() {
      AU.tone(523, 0, 0.1, 'sine', 0.13);
      AU.tone(659, 0, 0.1, 'sine', 0.13, 0.09);
      AU.tone(784, 0, 0.2, 'sine', 0.13, 0.18);
    },
  },
};
