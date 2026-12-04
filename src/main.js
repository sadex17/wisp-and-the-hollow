// Wisp & the Hollow — main.js
// Entry point. Owns the game object (state.G), the state machine
// (title → playing → paused → win / gameover), the frame loop, and the
// per-frame update: player → enemies → boss → particles / camera / music.
// No drawing lives here (see art.js); no damage lives here (see combat.js).

import { cv, state } from './core.js';
import { VW, VH, ROOMS, GROUND_Y } from './config.js';
import { AU } from './audio.js';
import { initInput, clearPressed } from './input.js';
import { initUI } from './ui.js';
import { buildWorld, mkBoss } from './level.js';
import { updatePlayer } from './player.js';
import { updateEnemies } from './enemies.js';
import { updateBoss } from './boss.js';
import { render } from './art.js';
import { saveBest, loadBest } from './utils.js';
import { CG } from './crazygames.js';

function newGame() {
  const w = buildWorld();
  state.G = {
    state: 'title',
    time: 0,
    score: 0,
    best: loadBest(),
    world: w,
    boss: mkBoss(),
    parts: [],
    bolts: [],
    spores: [],
    floats: [],
    cam: { x: 0, y: 0 },
    shake: 0,
    freeze: 0,
    msg: '',
    msgT: 0,
    winT: 0,
    player: {
      x: 80, y: GROUND_Y - 46, w: 28, h: 46,
      vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, jbuf: 0,
      jumps: 0, hp: 3, invuln: 0, atkT: 0, atkCd: 0, shootCd: 0,
      dashT: 0, dashCd: 0, dropT: 0, animT: 0, squash: 0, dead: false,
    },
    pip: { x: 60, y: 380, t: 0 },
    checkpoint: { x: 80 },
    wispsGot: 0,
    doubleJump: false,
    bossStarted: false,
  };
}

function startGame() {
  const G = state.G;
  if (!G) return;
  if (G.state === 'playing') return;
  if (G.state === 'win' || G.state === 'gameover') newGame();
  state.G.state = 'playing';
  AU.init();
  AU.sfx.click();
  CG.gameplayStart();
}

function togglePause() {
  const G = state.G;
  if (!G) return;
  if (G.state === 'playing') { G.state = 'paused'; AU.sfx.click(); CG.gameplayStop(); }
  else if (G.state === 'paused') { G.state = 'playing'; AU.sfx.click(); CG.gameplayStart(); }
}

function onEnterKey() {
  const G = state.G;
  if (!G) return;
  if (G.state === 'title') startGame();
  else if (G.state === 'win' || G.state === 'gameover') {
    newGame();
    state.G.state = 'playing';
    CG.gameplayStart();
  }
}

function updateFx(dt) {
  const G = state.G;
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const q = G.parts[i];
    q.t += dt;
    if (q.t >= q.life) { G.parts.splice(i, 1); continue; }
    q.vy += (q.grav || 0) * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
  }
  for (let j = G.floats.length - 1; j >= 0; j--) {
    const f = G.floats[j];
    f.t += dt;
    f.y -= 34 * dt;
    if (f.t > 1.1) G.floats.splice(j, 1);
  }
  if (G.msgT > 0) G.msgT -= dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 1.7);

  /* Camera: room clamp + look-ahead in the facing direction. */
  const p = G.player;
  let room = ROOMS[0];
  ROOMS.forEach((r) => { if (p.x >= r.x && p.x < r.x + r.w) room = r; });
  const target = p.x + p.w / 2 - VW / 2 + p.face * 56;
  const clamped = Math.max(room.x, Math.min(room.x + room.w - VW, target));
  G.cam.x += (clamped - G.cam.x) * Math.min(1, dt * 6);

  /* Combat music: any aggro enemy or the boss. */
  let threat = G.boss.active && !G.boss.dead;
  if (!threat) G.world.enemies.forEach((e) => { if (!e.dead && e.aggro) threat = true; });
  AU.setCombat(threat && G.state === 'playing');
}

function update(dt) {
  const G = state.G;
  G.time += dt;
  if (G.player.dead || (G.boss.dead && G.state === 'playing')) {
    G.winT -= dt;
    if (G.winT <= 0) {
      if (G.player.dead) {
        G.state = 'gameover';
        saveBest();
        CG.gameplayStop();
        CG.showMidgameAd();
      } else {
        G.state = 'win';
        CG.gameplayStop();
        CG.happyTime();
        CG.showMidgameAd();
      }
    }
  }
  updatePlayer(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateFx(dt);
}

/* ---- wiring ---- */
initInput({ onEnter: onEnterKey, onTogglePause: togglePause, onStart: startGame });
initUI({ onTogglePause: togglePause });

cv.addEventListener('pointerdown', () => {
  AU.init();
  const G = state.G;
  if (G && G.state === 'title') startGame();
  else if (G && (G.state === 'win' || G.state === 'gameover')) {
    newGame();
    state.G.state = 'playing';
    CG.gameplayStart();
  }
});

/* ---- main loop ---- */
newGame();
CG.init(); /* no-op off CrazyGames; loads the SDK on the portal build */
let lastT = performance.now();
let loadingReported = false;

function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const G = state.G;
  if (G.state === 'playing') {
    if (G.freeze > 0) G.freeze -= rdt;
    else update(rdt);
  } else {
    G.time += rdt;
    updateFx(rdt * 0.4);
  }
  render();
  if (!loadingReported) { loadingReported = true; CG.loadingFinished(); }
  clearPressed();
}

requestAnimationFrame(frame);
