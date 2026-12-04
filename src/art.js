// Wisp & the Hollow — art.js (HD)
// All rendering, drawn procedurally on Canvas: no image files.
// HD system: the canvas backing store is 1920x1080 (see core.js HD=2)
// and render() scales the context 2x, so every sprite is drawn with
// supersampled ink lines, two-tone shading and rim light. Milo, Pip and
// the enemies are drawn from distinct animation poses (idle bob, 4-frame
// run cycle, jump tuck, fall, attack swing, hurt flash, death poof via
// particles) — see drawMilo() / drawPip() / drawEnemies().
// Milo (spiky hair, cream crescent tee, skull mask on his backpack,
// pink-sole sneakers), Pip the green wisp, the three enemy archetypes,
// the Hollow King, the 3-layer parallax woods, HUD, title / pause /
// win / game-over screens. Palette and value separation follow
// docs/GDD.md §2: the foreground is always the darkest or brightest
// thing on screen.

import { ctx, HD } from './core.js';
import { state } from './core.js';
import { PAL, VW, VH, GROUND_Y, ROOMS } from './config.js';

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ink(fill, stroke, lw) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.5; ctx.lineJoin = 'round'; ctx.stroke(); }
}

function tree(x, base, h, seed, col) {
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.quadraticCurveTo(x + Math.sin(seed) * 14, base - h * 0.6, x + Math.cos(seed * 2) * 20, base - h);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(seed * 2) * 20, base - h);
  ctx.lineTo(x + Math.cos(seed * 2) * 20 - 26, base - h - 22);
  ctx.moveTo(x + Math.cos(seed * 2) * 20, base - h);
  ctx.lineTo(x + Math.cos(seed * 2) * 20 + 30, base - h - 16);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + Math.cos(seed * 2) * 20, base - h - 16, 26 + ((seed * 37) % 14), 0, 7);
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBG(cam) {
  const G = state.G;
  const gr = ctx.createLinearGradient(0, 0, 0, VH);
  gr.addColorStop(0, '#C2D4B8');
  gr.addColorStop(0.55, PAL.sage);
  gr.addColorStop(1, '#9DB894');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, VW, VH);
  /* moon + glow */
  const mg = ctx.createRadialGradient(800, 86, 6, 800, 86, 110);
  mg.addColorStop(0, 'rgba(242,232,201,0.55)');
  mg.addColorStop(1, 'rgba(242,232,201,0)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(800, 86, 110, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(800, 86, 34, 0, 7); ctx.fillStyle = 'rgba(242,232,201,0.9)'; ctx.fill();
  ctx.beginPath(); ctx.arc(786, 78, 30, 0, 7); ctx.fillStyle = 'rgba(169,188,163,0.5)'; ctx.fill();
  /* god-ray shafts */
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#FBF6E3';
  ctx.beginPath();
  ctx.moveTo(620, 0); ctx.lineTo(700, 0); ctx.lineTo(560, VH); ctx.lineTo(440, VH);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(300, 0); ctx.lineTo(340, 0); ctx.lineTo(240, VH); ctx.lineTo(170, VH);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  /* LAYER 1 — far hills + distant tree line, 0.12x */
  ctx.fillStyle = '#A3B99B';
  for (let i = 0; i < 8; i++) {
    const hx = i * 260 - ((cam.x * 0.12) % 260) - 60;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_Y + 46, 190, 62, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#93AB8D';
  for (let i = 0; i < 18; i++) {
    const fx = i * 120 - ((cam.x * 0.12) % 120);
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y + 34);
    ctx.lineTo(fx + 14, GROUND_Y - 26 - (i % 3) * 12);
    ctx.lineTo(fx + 28, GROUND_Y + 34);
    ctx.closePath();
    ctx.fill();
  }
  /* LAYER 2 — mid twisted trees + hanging moss, 0.3x */
  for (let j = 0; j < 10; j++) {
    const nx = j * 260 - ((cam.x * 0.3) % 260) + 60;
    tree(nx, GROUND_Y + 40, 250 + (j % 3) * 44, j * 2.3 + 9, '#77917C');
    /* hanging moss strands */
    ctx.strokeStyle = 'rgba(78,107,92,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nx + 30, GROUND_Y - 120);
    ctx.quadraticCurveTo(nx + 34, GROUND_Y - 92, nx + 28, GROUND_Y - 76);
    ctx.stroke();
  }
  /* LAYER 3 — near bushes + tall grass silhouettes, 0.55x */
  ctx.fillStyle = '#6E8B7A';
  for (let k = 0; k < 12; k++) {
    const bx = k * 180 - ((cam.x * 0.55) % 180) - 20;
    ctx.beginPath();
    ctx.ellipse(bx, GROUND_Y + 44, 66, 26, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - 30, GROUND_Y + 34, 16, 0, 7);
    ctx.arc(bx + 28, GROUND_Y + 36, 13, 0, 7);
    ctx.fill();
  }
  /* fireflies with glow */
  for (let k = 0; k < 16; k++) {
    const fx = ((k * 173) % VW) + Math.sin(G.time + k) * 16;
    const fy = 120 + ((k * 67) % 260) + Math.cos(G.time * 0.8 + k) * 8;
    const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, 9);
    fg.addColorStop(0, 'rgba(143,227,136,0.8)');
    fg.addColorStop(1, 'rgba(143,227,136,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fx, fy, 9, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(242,232,201,0.9)';
    ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, 7); ctx.fill();
  }
}

/** Foreground grass — drawn after the world, in front of the action.
 *  Only the bottom strip, sparse, so it frames the scene without
 *  hiding gameplay. Parallax 1.15x: it moves slightly faster than the world. */
function drawForeground(cam) {
  ctx.save();
  ctx.strokeStyle = '#4E6B5C';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const gx = i * 82 - ((cam.x * 1.15) % 82) - 10;
    const sway = Math.sin(state.G.time * 1.4 + i) * 3;
    const h = 14 + (i % 3) * 7;
    ctx.beginPath();
    ctx.moveTo(gx, VH);
    ctx.quadraticCurveTo(gx + sway, VH - h * 0.6, gx + sway * 1.6, VH - h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + 9, VH);
    ctx.quadraticCurveTo(gx + 9 - sway, VH - h * 0.5, gx + 6 - sway, VH - h * 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWorld(cam) {
  const G = state.G;
  const W = G.world;
  /* room doors (arches at boundaries) */
  [1600, 3400].forEach((dx) => {
    ctx.save();
    ctx.translate(dx - cam.x, 0);
    ctx.fillStyle = PAL.tealD;
    rr(-8, GROUND_Y - 118, 16, 118, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, GROUND_Y - 118, 44, Math.PI, 0);
    ctx.strokeStyle = PAL.tealD;
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.fillStyle = PAL.amber;
    ctx.beginPath();
    ctx.arc(0, GROUND_Y - 150, 6, 0, 7);
    ctx.fill();
    ctx.restore();
  });
  /* solids */
  W.solids.forEach((s) => {
    if (s.dead) return;
    const x = s.x - cam.x;
    if (x + s.w < -60 || x > VW + 60) return;
    if (s.secret) {
      ctx.fillStyle = s.flash > 0 ? '#FFF3D6' : PAL.teal;
      rr(x, s.y, s.w, s.h, 4);
      ink(null, PAL.ink, 2.5);
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, s.y + 16); ctx.lineTo(x + 14, s.y + 38); ctx.lineTo(x + 7, s.y + 58);
      ctx.moveTo(x + 20, s.y + 8); ctx.lineTo(x + 12, s.y + 30);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = '#5C7A66';
    ctx.fillRect(x, s.y, s.w, s.h);
    /* underside shading + pebbles (deterministic per tile, no flicker) */
    ctx.fillStyle = 'rgba(35,35,43,0.22)';
    ctx.fillRect(x, s.y + s.h - 16, s.w, 16);
    ctx.fillStyle = '#47634F';
    for (let d = 0; d < s.w; d += 46) {
      ctx.fillRect(x + d + 8, s.y + 26, 22, 5);
      ctx.fillRect(x + d + 22, s.y + 52, 16, 5);
      ctx.beginPath();
      ctx.arc(x + d + 34, s.y + s.h - 8, 2.4, 0, 7);
      ctx.fillStyle = '#6B8A76';
      ctx.fill();
      ctx.fillStyle = '#47634F';
    }
    ctx.fillStyle = PAL.teal;
    ctx.fillRect(x, s.y, s.w, 13);
    /* moss tufts along the top edge */
    ctx.fillStyle = PAL.wisp2;
    for (let g = 0; g < s.w; g += 26) {
      ctx.fillRect(x + g + ((g * 7) % 9), s.y - 4, 4, 6);
      ctx.fillRect(x + g + 9, s.y - 3, 3, 5);
    }
    ctx.strokeStyle = '#3E7D3A';
    ctx.lineWidth = 1.6;
    for (let g = 13; g < s.w; g += 52) {
      ctx.beginPath();
      ctx.moveTo(x + g, s.y);
      ctx.quadraticCurveTo(x + g + 2, s.y - 7, x + g + 5, s.y - 9);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(35,35,43,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, s.y, s.w, s.h);
  });
  /* one-way branch platforms */
  W.oneways.forEach((s) => {
    const x = s.x - cam.x;
    if (x + s.w < -40 || x > VW + 40) return;
    ctx.fillStyle = '#7A5C3E';
    rr(x, s.y, s.w, 11, 5);
    ink(null, PAL.ink, 2.2);
    ctx.fillStyle = PAL.wisp2;
    ctx.fillRect(x + 4, s.y - 3, s.w - 8, 4);
    ctx.strokeStyle = '#7A5C3E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 10, s.y + 10); ctx.lineTo(x + 4, s.y + 22);
    ctx.moveTo(x + s.w - 12, s.y + 10); ctx.lineTo(x + s.w - 5, s.y + 20);
    ctx.stroke();
  });
  /* thorns */
  W.thorns.forEach((t) => {
    const x = t.x - cam.x;
    if (x + t.w < -40 || x > VW + 40) return;
    for (let i = 0; i < t.w; i += 13) {
      ctx.beginPath();
      ctx.moveTo(x + i, GROUND_Y);
      ctx.lineTo(x + i + 6, GROUND_Y - 19);
      ctx.lineTo(x + i + 13, GROUND_Y);
      ctx.closePath();
      ink('#3A3A44', PAL.ink, 1.8);
      ctx.beginPath();
      ctx.arc(x + i + 6, GROUND_Y - 19, 2.4, 0, 7);
      ctx.fillStyle = PAL.amber;
      ctx.fill();
    }
  });
  /* crates */
  W.crates.forEach((c) => {
    if (c.dead) return;
    const x = c.x - cam.x;
    ctx.fillStyle = c.flash > 0 ? '#FFE9B0' : '#B08954';
    rr(x, c.y, c.w, c.h, 4);
    ink(null, PAL.ink, 2.5);
    ctx.strokeStyle = 'rgba(35,35,43,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, c.y + 5, c.w - 10, c.h - 10);
    ctx.beginPath();
    ctx.moveTo(x + 5, c.y + 5); ctx.lineTo(x + c.w - 5, c.y + c.h - 5);
    ctx.moveTo(x + c.w - 5, c.y + 5); ctx.lineTo(x + 5, c.y + c.h - 5);
    ctx.stroke();
  });
  /* lanterns */
  W.lanterns.forEach((l) => {
    const x = l.x - cam.x;
    if (x < -50 || x > VW + 50) return;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x, GROUND_Y - 58);
    ctx.stroke();
    if (l.lit) {
      const gl = ctx.createRadialGradient(x, GROUND_Y - 66, 2, x, GROUND_Y - 66, 52);
      gl.addColorStop(0, 'rgba(232,179,75,0.5)');
      gl.addColorStop(1, 'rgba(232,179,75,0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(x, GROUND_Y - 66, 52, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = l.lit ? PAL.amber : '#8B8B93';
    rr(x - 7, GROUND_Y - 78, 14, 17, 3);
    ink(null, PAL.ink, 2);
    if (l.lit) {
      ctx.fillStyle = '#FFF3C4';
      ctx.beginPath();
      ctx.arc(x, GROUND_Y - 69, 3.4, 0, 7);
      ctx.fill();
    }
  });
  /* wisps */
  W.wisps.forEach((w) => {
    if (w.taken) return;
    const x = w.x - cam.x;
    const y = w.y + Math.sin(w.t * 2.4) * 5;
    if (x < -40 || x > VW + 40) return;
    const gl = ctx.createRadialGradient(x, y, 2, x, y, 30);
    gl.addColorStop(0, 'rgba(143,227,136,0.65)');
    gl.addColorStop(1, 'rgba(143,227,136,0)');
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, 7);
    ink(PAL.wisp, PAL.ink, 2.2);
    ctx.beginPath();
    ctx.arc(x - 3.4, y - 1, 1.7, 0, 7);
    ctx.arc(x + 3.4, y - 1, 1.7, 0, 7);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y + 3.6, 2.2, 0.4, Math.PI - 0.4);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });
  /* room 2 pit shading hint */
  ctx.fillStyle = 'rgba(23,23,28,0.85)';
  ctx.fillRect(2350 - cam.x, GROUND_Y + 70, 150, 10);
}

function drawPip(cam) {
  const G = state.G;
  const pip = G.pip;
  const x = pip.x - cam.x;
  const y = pip.y;
  /* soft glow halo — Pip is a light source, not just a blob */
  const gl = ctx.createRadialGradient(x, y, 2, x, y, 30);
  gl.addColorStop(0, 'rgba(143,227,136,0.45)');
  gl.addColorStop(1, 'rgba(143,227,136,0)');
  ctx.fillStyle = gl;
  ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
  /* squash-and-stretch cycle: tall on the rise, wide on the fall */
  const bob = Math.sin(pip.t * 5);
  const sq = 1 + bob * 0.1;
  const wide = 1 - bob * 0.07;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wide, sq);
  /* wisp tail */
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.quadraticCurveTo(-3, 16 + bob * 3, 0, 12);
  ctx.quadraticCurveTo(3, 16 + bob * 3, 6, 8);
  ctx.closePath();
  ink(PAL.wisp2, PAL.ink, 1.8);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 11.5, 0, 0, 7);
  ink(G.player.invuln > 0.4 ? '#CFF5C9' : PAL.wisp, PAL.ink, 2.2);
  /* top highlight — the light catches Pip's head */
  ctx.fillStyle = 'rgba(251,246,227,0.75)';
  ctx.beginPath();
  ctx.ellipse(-3, -6, 4, 2.6, -0.5, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-3.4, -1.5, 1.6, 0, 7);
  ctx.arc(3.4, -1.5, 1.6, 0, 7);
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  ctx.fillStyle = 'rgba(232,138,160,0.65)';
  ctx.beginPath();
  ctx.arc(-6, 2.4, 2.2, 0, 7);
  ctx.arc(6, 2.4, 2.2, 0, 7);
  ctx.fill();
  ctx.restore();
}

/** Milo's animation pose, derived from physics state (never from timers
 *  alone, so the sprite can never disagree with the movement):
 *  idle (breathing bob) · run (4-frame cycle) · jump (tuck) · fall
 *  (split legs, arms out) · attack (strap swing) · hurt (invuln flash). */
function miloPose(p) {
  if (p.atkT > 0) return 'attack';
  if (!p.onGround) return p.vy < 0 ? 'jump' : 'fall';
  if (Math.abs(p.vx) > 20) return 'run';
  return 'idle';
}

/* 4-frame run cycle: [front leg, back leg, body bob, arm swing]. */
const RUN_FRAMES = [
  [7, -7, 0, 3],
  [2, 2, -1.6, 0],
  [-7, 7, 0, -3],
  [-2, -2, -1.6, 0],
];

function drawMilo(cam) {
  const G = state.G;
  const p = G.player;
  if (p.dead && G.state === 'playing' && G.winT < 0.4) return;
  const cx = p.x + p.w / 2 - cam.x;
  const by = p.y + p.h;
  const blink = p.invuln > 0 && (Math.floor(G.time * 16) % 2 === 0);
  const eyeBlink = (G.time % 3.4) < 0.12; /* natural blink every ~3s */
  const pose = miloPose(p);
  const runFrame = RUN_FRAMES[Math.floor(p.animT * 10) % 4];
  let l1 = 0, l2 = 0, bob = 0, armSwing = 0, lean = 0;
  if (pose === 'run') { [l1, l2, bob, armSwing] = runFrame; lean = 0.1; }
  else if (pose === 'jump') { l1 = 6; l2 = -4; bob = -2; armSwing = -6; }
  else if (pose === 'fall') { l1 = 4; l2 = -6; bob = 0; armSwing = 7; }
  else if (pose === 'idle') { bob = Math.sin(p.animT * 2.2) * 1.2; }
  else if (pose === 'attack') { l1 = 4; l2 = -3; lean = 0.16; }
  /* soft ground shadow — fades when Milo is high in the air */
  const airH = Math.max(0, (GROUND_Y - by) / 220);
  ctx.fillStyle = 'rgba(35,35,43,' + (0.24 * Math.max(0, 1 - airH)).toFixed(3) + ')';
  ctx.beginPath();
  ctx.ellipse(cx, GROUND_Y + 3, 15 * (1 - airH * 0.3), 3.6, 0, 0, 7);
  ctx.fill();
  ctx.save();
  ctx.translate(cx, by + bob);
  const sqY = 1 + p.squash * 0.55;
  const sqX = 1 - p.squash * 0.4;
  ctx.scale(p.face * sqX, sqY);
  ctx.rotate(lean);
  if (blink) ctx.globalAlpha = 0.35;
  const run = pose === 'run';
  const ph = p.animT * 13;
  /* backpack (behind body, on the back = -x side) */
  ctx.fillStyle = '#3A3F4A';
  rr(-19, -40, 13, 22, 5);
  ink(null, PAL.ink, 2.2);
  /* backpack shading + strap */
  ctx.fillStyle = 'rgba(35,35,43,0.25)';
  ctx.fillRect(-19, -24, 13, 6);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-19, -34); ctx.lineTo(-6, -34);
  ctx.stroke();
  /* skull mask hanging on backpack */
  ctx.beginPath();
  ctx.arc(-13, -26, 7.5, 0, 7);
  ink('#F7F3E6', PAL.ink, 2);
  /* mask shading: cheek shadow on the lower half */
  ctx.fillStyle = 'rgba(35,35,43,0.12)';
  ctx.beginPath();
  ctx.arc(-13, -23, 6, 0.3, Math.PI - 0.3);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-15.6, -27, 2.1, 0, 7);
  ctx.arc(-10.4, -27, 2.1, 0, 7);
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  ctx.fillRect(-14.4, -21.5, 2.8, 2.6);
  /* legs + pink-sole sneakers */
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 6.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -17); ctx.lineTo(-3 + l1, -3);
  ctx.moveTo(4, -17); ctx.lineTo(4 + l2, -3);
  ctx.stroke();
  ctx.fillStyle = PAL.cream2;
  rr(-9 + l1, -6, 12, 6, 3); ink(null, PAL.ink, 1.8);
  rr(0 + l2, -6, 12, 6, 3); ink(null, PAL.ink, 1.8);
  /* laces */
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-5 + l1, -4); ctx.lineTo(-1 + l1, -4);
  ctx.moveTo(4 + l2, -4); ctx.lineTo(8 + l2, -4);
  ctx.stroke();
  ctx.fillStyle = PAL.pink;
  ctx.fillRect(-9 + l1, -1.6, 12, 2.2);
  ctx.fillRect(0 + l2, -1.6, 12, 2.2);
  /* torso: cream tee with black crescent + shading */
  ctx.fillStyle = PAL.cream;
  rr(-10, -41, 20, 25, 6);
  ink(null, PAL.ink, 2.4);
  ctx.fillStyle = 'rgba(35,35,43,0.14)';
  ctx.fillRect(-10, -20, 20, 4);
  ctx.beginPath(); ctx.arc(2.5, -29, 4.6, 0, 7); ctx.fillStyle = PAL.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(4.6, -30, 3.9, 0, 7); ctx.fillStyle = PAL.cream; ctx.fill();
  /* arm + attack strap */
  if (p.atkT > 0) {
    const sw = Math.sin((0.22 - p.atkT) / 0.22 * Math.PI);
    ctx.strokeStyle = '#7A5C3E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -34);
    ctx.quadraticCurveTo(24, -36 + sw * 10, 34, -16 + sw * 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242,232,201,0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(14, -24, 24, -0.7 + sw * 0.9, 0.25 + sw * 0.9);
    ctx.stroke();
    /* impact star at the arc tip */
    ctx.fillStyle = 'rgba(232,179,75,0.9)';
    ctx.beginPath();
    ctx.arc(30, -14 + sw * 14, 3, 0, 7);
    ctx.fill();
  } else {
    ctx.strokeStyle = PAL.skin;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(8, -36);
    ctx.lineTo(11, -22 + armSwing + (run ? Math.sin(ph) * 3 : 0));
    ctx.stroke();
    /* hand */
    ctx.fillStyle = PAL.skin;
    ctx.beginPath();
    ctx.arc(11, -22 + armSwing, 3, 0, 7);
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  /* head */
  ctx.beginPath();
  ctx.arc(1, -52, 12.5, 0, 7);
  ink(PAL.skin, PAL.ink, 2.4);
  /* hair shadow on the forehead */
  ctx.fillStyle = 'rgba(23,23,28,0.14)';
  ctx.beginPath();
  ctx.arc(1, -58, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.fill();
  /* huge oval eyes (or blink lines) */
  if (eyeBlink) {
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1.5, -52); ctx.lineTo(8.5, -52);
    ctx.moveTo(9.5, -52); ctx.lineTo(14.5, -52);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(5, -52, 3.6, 5.6, 0, 0, 7);
    ctx.ellipse(11.5, -52, 3.2, 5.2, 0, 0, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, -50.6, 1.3, 0, 7);
    ctx.arc(12.4, -50.6, 1.2, 0, 7);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    /* eye shine */
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(6.6, -53.4, 0.9, 0, 7);
    ctx.arc(13, -53.4, 0.8, 0, 7);
    ctx.fill();
  }
  /* blush + mouth */
  ctx.fillStyle = 'rgba(232,138,160,0.55)';
  ctx.beginPath();
  ctx.arc(-4, -47, 2.6, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(7, -45.4, 1.8, 0.5, Math.PI - 0.6);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  /* wild spiky hair, two-tone: base + highlight strands */
  ctx.beginPath();
  const hx = -12, hy = -58;
  ctx.moveTo(hx, hy + 4); ctx.lineTo(hx - 4, hy - 6); ctx.lineTo(hx + 1, hy - 3);
  ctx.lineTo(hx + 0, hy - 12); ctx.lineTo(hx + 6, hy - 5);
  ctx.lineTo(hx + 8, hy - 14); ctx.lineTo(hx + 13, hy - 5); ctx.lineTo(hx + 19, hy - 11);
  ctx.lineTo(hx + 20, hy - 2); ctx.lineTo(hx + 25, hy - 5);
  ctx.lineTo(hx + 23, hy + 5); ctx.lineTo(hx + 15, hy + 1); ctx.lineTo(hx + 7, hy + 3);
  ctx.closePath();
  ink(PAL.hair, PAL.ink, 2);
  ctx.strokeStyle = '#3A3A44';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(hx + 4, hy - 8); ctx.lineTo(hx + 7, hy - 3);
  ctx.moveTo(hx + 11, hy - 10); ctx.lineTo(hx + 14, hy - 4);
  ctx.moveTo(hx + 18, hy - 7); ctx.lineTo(hx + 20, hy - 2);
  ctx.stroke();
  /* double-jump rim light: Pip's glow catches the hair */
  if (G.doubleJump) {
    ctx.strokeStyle = 'rgba(143,227,136,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(hx + 19, hy - 11); ctx.lineTo(hx + 20, hy - 2); ctx.lineTo(hx + 25, hy - 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEnemies(cam) {
  const G = state.G;
  G.world.enemies.forEach((e) => {
    if (e.dead) return;
    const x = e.x - cam.x;
    if (x + e.w < -60 || x > VW + 60) return;
    const cx = x + e.w / 2;
    const by = e.y + e.h;
    const flash = e.flash > 0;
    ctx.save();
    ctx.translate(cx, by);
    /* soft ground shadow — enemies read as standing on the world */
    ctx.fillStyle = 'rgba(35,35,43,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 2, e.w * 0.42, 3.2, 0, 0, 7);
    ctx.fill();
    if (e.type === 'crawler') {
      const wig = Math.sin(G.time * 16 + e.home) * 1.6;
      ctx.fillStyle = flash ? '#FFFFFF' : PAL.ink;
      ctx.beginPath();
      ctx.ellipse(0, -11, 21, 12, 0, Math.PI, 0);
      ctx.closePath();
      ink(null, PAL.ink, 2.2);
      ctx.fillStyle = flash ? '#FFFFFF' : PAL.ink;
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        ctx.moveTo(i * 8, -8);
        ctx.lineTo(i * 8 + ((i % 2) ? wig : -wig), 0);
      }
      ctx.stroke();
      if (e.state === 'windup') {
        ctx.fillStyle = PAL.amber;
        ctx.font = 'bold 17px Nunito';
        ctx.textAlign = 'center';
        ctx.fillText('!', 0, -34);
      }
      ctx.fillStyle = e.state === 'charge' ? PAL.pink : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-7 * e.face, -14, 3.4, 0, 7);
      ctx.arc(6 * e.face, -14, 3.4, 0, 7);
      ctx.fill();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(-7 * e.face, -14, 1.4, 0, 7);
      ctx.arc(6 * e.face, -14, 1.4, 0, 7);
      ctx.fill();
    } else if (e.type === 'spitter') {
      const puff = e.shootCd < 0.4 ? 1.25 : 1;
      ctx.fillStyle = flash ? '#FFFFFF' : '#5E8F5A';
      rr(-11, -26, 22, 26, 8);
      ink(null, PAL.ink, 2.2);
      ctx.beginPath();
      ctx.arc(0, -30, 11 * puff, 0, 7);
      ink(flash ? '#FFFFFF' : PAL.wisp2, PAL.ink, 2.2);
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(-3.6 * e.face, -31, 1.7, 0, 7);
      ctx.arc(3.4 * e.face, -31, 1.7, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#3E7D3A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-13, -12, -9, -20);
      ctx.moveTo(8, 0); ctx.quadraticCurveTo(13, -12, 9, -20);
      ctx.stroke();
      ctx.fillStyle = PAL.wisp2;
      ctx.beginPath();
      ctx.arc(-10, -22, 3.6, 0, 7);
      ctx.arc(10, -22, 3.6, 0, 7);
      ctx.fill();
    } else if (e.type === 'brute') {
      ctx.scale(e.face, 1);
      /* shield on front (+x after facing scale) */
      ctx.fillStyle = '#8A6B3F';
      rr(14, -58, 13, 52, 6);
      ink(null, PAL.ink, 2.6);
      ctx.fillStyle = PAL.amber;
      ctx.beginPath();
      ctx.arc(20.5, -32, 3.4, 0, 7);
      ctx.fill();
      ctx.fillStyle = flash ? '#FFFFFF' : '#6B6558';
      rr(-17, -56, 32, 44, 10);
      ink(null, PAL.ink, 2.6);
      ctx.fillStyle = flash ? '#FFFFFF' : '#57534A';
      rr(-14, -68, 26, 15, 6);
      ink(null, PAL.ink, 2.4);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(2, -61, 3.4, 0, 7);
      ctx.arc(9, -61, 3.4, 0, 7);
      ctx.fill();
      ctx.fillStyle = PAL.pink;
      ctx.beginPath();
      ctx.arc(2, -61, 1.5, 0, 7);
      ctx.arc(9, -61, 1.5, 0, 7);
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-8, -12); ctx.lineTo(-10, 0);
      ctx.moveTo(8, -12); ctx.lineTo(11, 0);
      ctx.stroke();
      /* hp pips */
      for (let hpi = 0; hpi < e.hp; hpi++) {
        ctx.fillStyle = PAL.pink;
        ctx.fillRect(-15 + hpi * 6, -80, 4.4, 4.4);
      }
    }
    ctx.restore();
  });
}

function drawBoss(cam) {
  const G = state.G;
  const b = G.boss;
  if (b.dead) return;
  const x = b.x - cam.x;
  if (x + b.w < -80 || x > VW + 80) return;
  const cx = x + b.w / 2;
  const top = b.y;
  const flash = b.flash > 0;
  if (b.state === 'rise' || b.state === 'slam') {
    const tx = (b.slamX || b.x) + b.w / 2 - cam.x;
    ctx.fillStyle = 'rgba(232,138,160,0.45)';
    ctx.beginPath();
    ctx.ellipse(tx, GROUND_Y - 4, 58, 9, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = PAL.pink;
    ctx.font = 'bold 15px Nunito';
    ctx.textAlign = 'center';
    ctx.fillText('▼', tx, GROUND_Y - 18);
  }
  ctx.save();
  ctx.translate(cx, top + b.h);
  const tele = b.state.indexOf('tele') === 0;
  if (tele && (Math.floor(G.time * 10) % 2 === 0)) ctx.globalAlpha = 0.55;
  if (b.state === 'spin') ctx.rotate(Math.sin(G.time * 30) * 0.16);
  /* soft ground shadow */
  ctx.fillStyle = 'rgba(35,35,43,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 52, 5, 0, 0, 7);
  ctx.fill();
  /* crown glow — the stolen light leaks out around the skull */
  const cg = ctx.createRadialGradient(0, -110, 4, 0, -110, 70);
  cg.addColorStop(0, 'rgba(232,179,75,0.35)');
  cg.addColorStop(1, 'rgba(232,179,75,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(0, -110, 70, 0, 7); ctx.fill();
  /* shadow cloak */
  ctx.beginPath();
  ctx.moveTo(-46, -58);
  ctx.quadraticCurveTo(-58, -6, -38, 0);
  ctx.lineTo(-18, -7); ctx.lineTo(-4, 0); ctx.lineTo(12, -7); ctx.lineTo(30, 0); ctx.lineTo(46, -6);
  ctx.quadraticCurveTo(56, -10, 44, -58);
  ctx.closePath();
  ink(flash ? '#DDD' : '#2E2E38', PAL.ink, 2.6);
  /* giant skull */
  ctx.beginPath();
  ctx.ellipse(0, -88, 52, 44, 0, 0, 7);
  ink(flash ? '#FFFFFF' : '#F7F3E6', PAL.ink, 3.4);
  ctx.fillStyle = flash ? '#FFFFFF' : '#F7F3E6';
  rr(-24, -52, 48, 20, 7);
  ink(null, PAL.ink, 3);
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.ellipse(-19, -90, 11.5, 15, 0, 0, 7);
  ctx.ellipse(19, -90, 11.5, 15, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = b.phase === 2 ? PAL.pink : PAL.amber;
  ctx.beginPath();
  ctx.arc(-19, -90, 3.6, 0, 7);
  ctx.arc(19, -90, 3.6, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -76); ctx.lineTo(-5, -64); ctx.lineTo(5, -64);
  ctx.closePath();
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let ti = -2; ti <= 2; ti++) {
    ctx.moveTo(ti * 9, -50);
    ctx.lineTo(ti * 9, -36);
  }
  ctx.stroke();
  /* crown of stolen light */
  ctx.fillStyle = PAL.amber;
  ctx.beginPath();
  ctx.moveTo(-26, -126); ctx.lineTo(-26, -140); ctx.lineTo(-13, -131);
  ctx.lineTo(0, -144); ctx.lineTo(13, -131); ctx.lineTo(26, -140); ctx.lineTo(26, -126);
  ctx.closePath();
  ink(null, PAL.ink, 2.4);
  ctx.fillStyle = PAL.wisp;
  ctx.beginPath();
  ctx.arc(0, -133, 4, 0, 7);
  ctx.fill();
  if (tele) {
    ctx.fillStyle = PAL.amber;
    ctx.font = 'bold 30px Gaegu';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -156);
  }
  ctx.restore();
}

function drawProjectiles(cam) {
  const G = state.G;
  G.bolts.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x - cam.x, b.y, 6, 0, 7);
    ink(PAL.wisp, PAL.ink, 1.8);
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(b.x - cam.x - 1.6, b.y - 1.6, 2, 0, 7);
    ctx.fill();
  });
  G.spores.forEach((s) => {
    ctx.beginPath();
    ctx.arc(s.x - cam.x, s.y, 7.5, 0, 7);
    ink(PAL.wisp2, PAL.ink, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(s.x - cam.x - 2, s.y - 2, 2.2, 0, 7);
    ctx.fill();
  });
  /* Particles — shaped, not just dots: wisp sparks are 4-point stars,
   *  ink/shadow bursts are tumbling leaf diamonds, everything else is a
   *  soft round mote. Shape is derived from colour, so no data change
   *  was needed in utils.js. */
  G.parts.forEach((q) => {
    const a = 1 - q.t / q.life;
    const px = q.x - cam.x;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(px, q.y);
    if (q.col === PAL.wisp || q.col === PAL.wisp2 || q.col === '#FFF' || q.col === PAL.cream) {
      /* 4-point sparkle */
      ctx.fillStyle = q.col;
      ctx.beginPath();
      ctx.moveTo(0, -q.sz * 1.6);
      ctx.quadraticCurveTo(q.sz * 0.4, -q.sz * 0.4, q.sz * 1.6, 0);
      ctx.quadraticCurveTo(q.sz * 0.4, q.sz * 0.4, 0, q.sz * 1.6);
      ctx.quadraticCurveTo(-q.sz * 0.4, q.sz * 0.4, -q.sz * 1.6, 0);
      ctx.quadraticCurveTo(-q.sz * 0.4, -q.sz * 0.4, 0, -q.sz * 1.6);
      ctx.fill();
    } else if (q.col === PAL.ink || q.col === '#4A4A55' || q.col === '#2E2E38') {
      /* tumbling leaf diamond */
      ctx.rotate(q.t * 6 + q.x * 0.01);
      ctx.fillStyle = q.col;
      ctx.beginPath();
      ctx.moveTo(0, -q.sz);
      ctx.lineTo(q.sz * 0.7, 0);
      ctx.lineTo(0, q.sz);
      ctx.lineTo(-q.sz * 0.7, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = q.col;
      ctx.beginPath();
      ctx.arc(0, 0, q.sz, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  });
  ctx.globalAlpha = 1;
  ctx.font = 'bold 14px Nunito';
  ctx.textAlign = 'center';
  G.floats.forEach((f) => {
    ctx.globalAlpha = 1 - f.t / 1.1;
    ctx.fillStyle = f.col;
    ctx.strokeStyle = 'rgba(35,35,43,0.7)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.txt, f.x - cam.x, f.y);
    ctx.fillText(f.txt, f.x - cam.x, f.y);
    ctx.globalAlpha = 1;
  });
}

function heart(x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -14, 0, -7);
  ctx.bezierCurveTo(6, -14, 11, -4, 0, 5);
  ctx.closePath();
  ink(full ? PAL.pink : '#5A5A63', PAL.ink, 2);
  ctx.restore();
}

function drawHUD() {
  const G = state.G;
  const p = G.player;
  ctx.save();
  rr(12, 10, 246, 44, 10);
  ctx.fillStyle = 'rgba(35,35,43,0.72)';
  ctx.fill();
  for (let i = 0; i < 3; i++) heart(34 + i * 30, 34, i < p.hp);
  ctx.fillStyle = PAL.wisp;
  ctx.beginPath();
  ctx.arc(128, 32, 8, 0, 7);
  ctx.fill();
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = PAL.cream;
  ctx.font = 'bold 17px Nunito';
  ctx.textAlign = 'left';
  ctx.fillText(G.wispsGot + ' / 6', 142, 38);
  ctx.fillStyle = PAL.amber;
  ctx.font = 'bold 15px Nunito';
  ctx.fillText('★ ' + G.score, 196, 38);
  /* dash + double jump indicators */
  ctx.font = 'bold 11px Nunito';
  ctx.fillStyle = p.dashCd <= 0 ? PAL.wisp : 'rgba(242,232,201,0.5)';
  ctx.fillText(p.dashCd <= 0 ? 'DASH READY' : 'dash ' + p.dashCd.toFixed(1), 20, 70);
  if (G.doubleJump) {
    ctx.fillStyle = PAL.wisp;
    ctx.fillText('✦ DOUBLE JUMP', 110, 70);
  }
  /* room name */
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(35,35,43,0.75)';
  ctx.font = 'bold 13px Nunito';
  let room = ROOMS[0];
  ROOMS.forEach((r) => { if (p.x >= r.x) room = r; });
  ctx.fillText(room.name, VW - 16, 26);
  ctx.restore();
  /* boss bar */
  const b = G.boss;
  if (b.active && !b.dead) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = PAL.cream;
    ctx.font = 'bold 17px Gaegu';
    ctx.strokeStyle = 'rgba(35,35,43,0.8)';
    ctx.lineWidth = 4;
    ctx.strokeText('THE HOLLOW KING' + (b.phase === 2 ? ' — ENRAGED' : ''), VW / 2, VH - 38);
    ctx.fillText('THE HOLLOW KING' + (b.phase === 2 ? ' — ENRAGED' : ''), VW / 2, VH - 38);
    rr(VW / 2 - 210, VH - 30, 420, 14, 7);
    ctx.fillStyle = 'rgba(35,35,43,0.8)';
    ctx.fill();
    const w = Math.max(0, 420 * (b.hp / b.maxhp));
    if (w > 0) {
      rr(VW / 2 - 207, VH - 27, w - 6 > 0 ? w : 6, 8, 4);
      ctx.fillStyle = b.phase === 2 ? PAL.pink : PAL.amber;
      ctx.fill();
    }
    ctx.restore();
  }
  /* message banner */
  if (G.msgT > 0 && G.state === 'playing') {
    ctx.save();
    ctx.globalAlpha = Math.min(1, G.msgT);
    ctx.font = 'bold 19px Gaegu';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(G.msg).width + 36;
    rr(VW / 2 - tw / 2, 86, tw, 36, 10);
    ctx.fillStyle = 'rgba(35,35,43,0.82)';
    ctx.fill();
    ctx.fillStyle = PAL.cream;
    ctx.fillText(G.msg, VW / 2, 110);
    ctx.restore();
  }
}

function panel(title, lines, foot) {
  const G = state.G;
  ctx.fillStyle = 'rgba(23,23,28,0.62)';
  ctx.fillRect(0, 0, VW, VH);
  const w = 620;
  const h = 118 + lines.length * 25;
  rr(VW / 2 - w / 2, VH / 2 - h / 2, w, h, 18);
  ctx.fillStyle = PAL.cream;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Gaegu';
  ctx.fillText(title, VW / 2, VH / 2 - h / 2 + 62);
  ctx.font = '600 16.5px Nunito';
  let y = VH / 2 - h / 2 + 98;
  lines.forEach((l) => { ctx.fillText(l, VW / 2, y); y += 25; });
  if (foot) {
    ctx.font = 'bold 19px Gaegu';
    ctx.fillStyle = PAL.tealD;
    ctx.fillText(foot, VW / 2, VH / 2 + h / 2 - 20);
  }
}

function drawHUDTitle() {
  const G = state.G;
  ctx.fillStyle = 'rgba(23,23,28,0.86)';
  ctx.fillRect(0, 0, VW, VH);
  ctx.textAlign = 'center';
  ctx.font = 'bold 74px Gaegu';
  ctx.fillStyle = PAL.cream;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 9;
  ctx.strokeText('Wisp & the Hollow', VW / 2, 138);
  ctx.fillText('Wisp & the Hollow', VW / 2, 138);
  ctx.font = '600 18px Nunito';
  ctx.fillStyle = PAL.cream;
  ctx.fillText('The Hollow stole the town’s light. Cross the woods, recover the 6 Lost Wisps,', VW / 2, 178);
  ctx.fillText('and take the crown back from the Hollow King.', VW / 2, 202);
  const bx = VW / 2 - 110, by = 232;
  rr(bx, by, 220, 52, 26);
  ctx.fillStyle = PAL.wisp2;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 27px Gaegu';
  ctx.fillText('▶  START', VW / 2, by + 36);
  ctx.font = '600 15.5px Nunito';
  ctx.fillStyle = PAL.cream;
  const lines = [
    'A / D — move      Space — jump (hold for higher, again mid-air after 3 wisps)',
    'J — backpack-strap swing      L — Pip wisp shot      K — dash (i-frames)',
    'S / ↓ — drop through branch platforms      P — pause',
    'Thorns and pits cost 1 heart. Brutes block frontal hits — get behind them!',
  ];
  let y = 326;
  lines.forEach((l) => { ctx.fillText(l, VW / 2, y); y += 24; });
  ctx.font = 'bold 16px Nunito';
  ctx.fillStyle = PAL.amber;
  ctx.fillText(G.best > 0 ? ('Best score on this device: ' + G.best) : 'No best score yet — be the first light in the Hollow.', VW / 2, y + 12);
  ctx.font = '600 14px Nunito';
  ctx.fillStyle = 'rgba(242,232,201,0.85)';
  ctx.fillText('Click / tap the game or press Enter to start · On phones, touch buttons appear below the game', VW / 2, y + 40);
}

/** Top-level render — called every frame by main.js.
 *  HD: the context is scaled 2x for the whole frame, so every draw call
 *  below works in logical 960x540 coordinates while the backing store
 *  is 1920x1080 (see core.js). The transform is re-applied every frame
 *  so no caller can leave it in a scaled/translated state. */
export function render() {
  const G = state.G;
  const cam = G.cam;
  ctx.setTransform(HD, 0, 0, HD, 0, 0);
  const shx = (Math.random() - 0.5) * 2 * G.shake * G.shake * 13;
  const shy = (Math.random() - 0.5) * 2 * G.shake * G.shake * 9;
  ctx.save();
  ctx.translate(shx, shy);
  drawBG(cam);
  drawWorld(cam);
  drawEnemies(cam);
  drawBoss(cam);
  drawPip(cam);
  drawMilo(cam);
  drawProjectiles(cam);
  drawForeground(cam);
  ctx.restore();
  /* vignette */
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.42, VW / 2, VH / 2, VH * 0.95);
  vg.addColorStop(0, 'rgba(23,23,28,0)');
  vg.addColorStop(1, 'rgba(23,23,28,0.30)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VW, VH);
  if (G.state === 'playing' || G.state === 'paused') drawHUD();
  if (G.state === 'title') drawHUDTitle();
  if (G.state === 'paused') {
    panel('Paused', ['Milo catches his breath. Pip keeps watch.'], 'Press P / Esc or tap Pause to resume');
  }
  if (G.state === 'win') {
    panel('The Light Returns!', [
      'The Hollow King crumbles — and the stolen light pours home.',
      'Wisps found: ' + G.wispsGot + ' / 6      Score: ' + G.score,
      'Best score: ' + G.best,
    ], 'Press Enter or tap to play again');
  }
  if (G.state === 'gameover') {
    panel('The Hollow Wins… This Time', [
      'Milo’s lantern goes out in the dark woods.',
      'Wisps found: ' + G.wispsGot + ' / 6      Score: ' + G.score,
      'Best score: ' + G.best,
    ], 'Press Enter or tap to try again');
  }
}
