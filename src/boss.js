// Wisp & the Hollow — boss.js
// The Hollow King — a giant skull on a cloak of shadow, 30 HP.
// Finite state machine: idle → telegraphed attack → attack → recover.
//   Phase 1: skull slam (shadow + "▼" telegraph, then a shake) and summoning Crawlers.
//   Phase 2 (below 50% HP): enraged — faster slams, plus a spinning skull
//   charge across the arena. Dash i-frames are the key to both phases.
// The Phase 2 trigger itself lives in combat.js damageBoss().

import { state } from './core.js';
import { PAL, GROUND_Y } from './config.js';
import { AU } from './audio.js';
import { burst, hitstop, shake } from './utils.js';
import { hurtPlayer } from './combat.js';
import { mkEnemy } from './level.js';

export function updateBoss(dt) {
  const G = state.G;
  const b = G.boss;
  if (!b.active || b.dead) return;
  const p = G.player;
  const pcx = p.x + p.w / 2;
  const bcx = b.x + b.w / 2;
  if (b.flash > 0) b.flash -= dt;
  b.t -= dt;
  if (b.summonCd > 0) b.summonCd -= dt;
  b.face = pcx < bcx ? -1 : 1;
  const speedMul = b.phase === 2 ? 1.45 : 1;

  if (b.state === 'idle') {
    b.vx = 0;
    b.y = GROUND_Y - b.h + Math.sin(G.time * 2) * 4;
    if (b.t <= 0) {
      const r = Math.random();
      if (b.phase === 2 && r < 0.38) { b.state = 'tele_spin'; b.t = 0.55; }
      else if (b.summonCd <= 0 && r < 0.62) { b.state = 'tele_summon'; b.t = 0.6; }
      else { b.state = 'tele_slam'; b.t = 0.6; }
    }
  } else if (b.state === 'tele_slam' || b.state === 'tele_summon' || b.state === 'tele_spin') {
    b.vx = 0;
    if (b.t <= 0) {
      if (b.state === 'tele_slam') {
        b.state = 'rise'; b.t = 0.5;
        b.slamX = Math.max(3480, Math.min(4680 - b.w, pcx - b.w / 2));
      } else if (b.state === 'tele_summon') {
        b.state = 'summon'; b.t = 0.5; b.summonCd = 7;
        AU.sfx.roar();
        const alive = G.world.enemies.filter((e) => !e.dead).length;
        if (alive < 2) {
          G.world.enemies.push(mkEnemy('crawler', b.x - 80, GROUND_Y));
          G.world.enemies.push(mkEnemy('crawler', b.x + b.w + 40, GROUND_Y));
          burst(b.x - 60, GROUND_Y - 20, 14, [PAL.ink, PAL.wisp], 150, 70);
          burst(b.x + b.w + 60, GROUND_Y - 20, 14, [PAL.ink, PAL.wisp], 150, 70);
        }
      } else {
        b.state = 'spin'; b.t = 1.05 / speedMul;
        b.vx = b.face * 430 * speedMul;
        AU.sfx.roar();
      }
    }
  } else if (b.state === 'rise') {
    b.y -= 260 * dt;
    if (b.t <= 0) { b.state = 'slam'; b.x = b.slamX; }
  } else if (b.state === 'slam') {
    b.y += 880 * dt;
    if (b.y >= GROUND_Y - b.h) {
      b.y = GROUND_Y - b.h;
      b.state = 'recover';
      b.t = b.phase === 2 ? 0.55 : 0.85;
      shake(0.85);
      hitstop(0.05);
      AU.sfx.crate();
      burst(b.x + b.w / 2, GROUND_Y, 26, [PAL.cream, PAL.teal, PAL.ink], 240, 60);
      if (Math.abs(pcx - (b.x + b.w / 2)) < 120 && p.onGround) hurtPlayer(b.x + b.w / 2, {});
    }
  } else if (b.state === 'summon') {
    if (b.t <= 0) { b.state = 'idle'; b.t = 0.9 / speedMul; }
  } else if (b.state === 'spin') {
    b.x += b.vx * dt;
    b.y = GROUND_Y - b.h;
    if (Math.random() < dt * 30) {
      G.parts.push({ x: bcx, y: GROUND_Y - 6, vx: (Math.random() - 0.5) * 60, vy: -40, life: 0.35, t: 0, col: PAL.cream, sz: 3, grav: 0 });
    }
    if (b.x < 3440) { b.x = 3440; b.vx = Math.abs(b.vx); }
    if (b.x > 4800 - b.w) { b.x = 4800 - b.w; b.vx = -Math.abs(b.vx); }
    if (b.t <= 0) { b.state = 'idle'; b.t = 0.7 / speedMul; b.vx = 0; }
  } else if (b.state === 'recover') {
    if (b.t <= 0) { b.state = 'idle'; b.t = b.phase === 2 ? 0.55 : 0.9; }
  }
}
