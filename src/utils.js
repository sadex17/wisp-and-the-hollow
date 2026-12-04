// Wisp & the Hollow — utils.js
// Small shared helpers: collision, particles, floating score text,
// hit-stop / screen shake / message banner, and best-score persistence.

import { state } from './core.js';
import { PAL } from './config.js';

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function burst(x, y, n, cols, spd, up) {
  const G = state.G;
  if (!G) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.3 + Math.random() * 0.7) * (spd || 120);
    G.parts.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - (up || 40),
      life: 0.5 + Math.random() * 0.5,
      t: 0,
      col: cols[Math.floor(Math.random() * cols.length)],
      sz: 2 + Math.random() * 3.5,
      grav: 300,
    });
  }
}

export function floatText(x, y, txt, col) {
  state.G.floats.push({ x, y, txt, col: col || PAL.cream, t: 0 });
}

export function addScore(n, x, y) {
  state.G.score += n;
  if (x !== undefined) floatText(x, y, '+' + n, PAL.amber);
}

/** Freeze-frame hit-stop (seconds). */
export function hitstop(t) {
  state.G.freeze = Math.max(state.G.freeze, t);
}

/** Trauma-based screen shake, 0..1. */
export function shake(n) {
  state.G.shake = Math.min(1, state.G.shake + n);
}

export function showMsg(t, dur) {
  state.G.msg = t;
  state.G.msgT = dur || 2.4;
}

export function saveBest() {
  const G = state.G;
  if (G.score > G.best) {
    G.best = G.score;
    try { localStorage.setItem('wispBest', String(G.best)); } catch (e) { /* private mode */ }
  }
}

export function loadBest() {
  try { return parseInt(localStorage.getItem('wispBest') || '0', 10) || 0; } catch (e) { return 0; }
}
