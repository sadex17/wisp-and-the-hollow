// Wisp & the Hollow — combat.js
// All damage lives here, so player.js / enemies.js / boss.js can share it
// without importing each other (no circular dependencies):
//   hurtPlayer()      — player takes a hit (invulnerability, knockback, death)
//   playerAttackHit() — the strap-swing arc: enemies, crates, secret wall, boss
//   damageEnemy()     — incl. the Husk Brute's frontal shield (CLANG!)
//   damageBoss()      — incl. the Phase 2 trigger at 50% HP

import { state } from './core.js';
import { TUN, PAL, GROUND_Y } from './config.js';
import { AU } from './audio.js';
import { overlap, burst, floatText, addScore, hitstop, shake, showMsg, saveBest } from './utils.js';

export function hurtPlayer(fromX, opts) {
  const G = state.G;
  const p = G.player;
  if (p.invuln > 0 || p.dashT > 0 || p.dead) return false;
  p.hp--;
  p.invuln = 1.2;
  AU.sfx.hurt();
  hitstop(0.06);
  shake(0.45);
  burst(p.x + p.w / 2, p.y + p.h / 2, 10, [PAL.pink, PAL.cream], 140, 60);
  p.vy = -260;
  p.vx = (p.x + p.w / 2 < fromX ? -1 : 1) * 220;
  if (opts && opts.thorn) p.vy = -380;
  if (p.hp <= 0) {
    p.dead = true;
    G.winT = 1.1;
    burst(p.x + p.w / 2, p.y + p.h / 2, 26, [PAL.cream, PAL.wisp, PAL.ink], 200, 120);
  }
  return true;
}

export function respawnAtCheckpoint() {
  const G = state.G;
  const p = G.player;
  p.x = G.checkpoint.x;
  p.y = GROUND_Y - p.h - 4;
  p.vx = 0; p.vy = 0;
  p.invuln = 1.2;
}

export function playerAttackHit() {
  const G = state.G;
  const p = G.player;
  const box = {
    x: p.face > 0 ? p.x + p.w - 6 : p.x - TUN.meleeRange + 6,
    y: p.y + 2,
    w: TUN.meleeRange,
    h: p.h - 4,
  };
  let hitSomething = false;

  G.world.enemies.forEach((e) => {
    if (e.dead) return;
    if (overlap(box, e)) { hitSomething = true; damageEnemy(e, 1, p.x + p.w / 2, true); }
  });

  G.world.crates.forEach((c) => {
    if (c.dead) return;
    if (overlap(box, c)) {
      hitSomething = true;
      c.hp--; c.flash = 0.12;
      burst(c.x + c.w / 2, c.y + c.h / 2, 6, ['#B08954', '#8A6B3F'], 120, 60);
      AU.sfx.crate();
      if (c.hp <= 0) {
        c.dead = true;
        addScore(10, c.x, c.y - 6);
        burst(c.x + c.w / 2, c.y + c.h / 2, 14, ['#B08954', '#8A6B3F', PAL.cream], 170, 90);
      }
    }
  });

  G.world.solids.forEach((s) => {
    if (!s.secret || s.dead) return;
    if (overlap(box, s)) {
      hitSomething = true;
      s.hp--; s.flash = 0.12;
      burst(s.x + s.w / 2, s.y + 30, 8, [PAL.teal, PAL.cream], 130, 40);
      AU.sfx.crate();
      if (s.hp <= 0) {
        s.dead = true;
        showMsg('A secret! The wall crumbles…', 2.6);
        burst(s.x + s.w / 2, s.y + s.h / 2, 22, [PAL.teal, PAL.tealD, PAL.cream], 200, 80);
        shake(0.3);
      }
    }
  });

  const b = G.boss;
  if (b.active && !b.dead && overlap(box, b)) {
    hitSomething = true;
    damageBoss(1, p.x + p.w / 2);
  }
  if (hitSomething) hitstop(0.05);
}

export function damageEnemy(e, dmg, fromX, melee) {
  // Husk Brute: the bark shield blocks frontal hits (melee and bolts alike).
  // The shield is on its front — the side it faces. Hit it from behind or above.
  if (e.type === 'brute') {
    const playerLeft = fromX < e.x + e.w / 2;
    const frontHit = (e.face < 0 && playerLeft) || (e.face > 0 && !playerLeft);
    if (frontHit) {
      AU.sfx.hit();
      floatText(e.x + e.w / 2, e.y - 8, 'CLANG!', PAL.amber);
      if (melee) burst(e.x + e.w / 2, e.y + e.h / 2, 5, [PAL.amber], 100, 30);
      return;
    }
  }
  e.hp -= dmg;
  e.flash = 0.14;
  AU.sfx.hit();
  e.vx = (e.x + e.w / 2 < fromX ? -1 : 1) * 160;
  burst(e.x + e.w / 2, e.y + e.h / 2, 7, [PAL.ink, PAL.wisp], 130, 50);
  if (e.hp <= 0) {
    e.dead = true;
    hitstop(0.07);
    const sc = e.type === 'crawler' ? 50 : (e.type === 'spitter' ? 75 : 100);
    addScore(sc, e.x, e.y - 8);
    burst(e.x + e.w / 2, e.y + e.h / 2, 20, [PAL.ink, '#4A4A55', PAL.wisp], 190, 90);
    AU.sfx.die();
  }
}

export function damageBoss(dmg, fromX) {
  const G = state.G;
  const b = G.boss;
  b.hp -= dmg;
  b.flash = 0.12;
  AU.sfx.hit();
  burst(fromX, b.y + 50, 6, [PAL.cream, PAL.amber], 140, 40);
  if (b.phase === 1 && b.hp <= b.maxhp / 2) {
    b.phase = 2;
    b.state = 'idle';
    b.t = 0.4;
    hitstop(0.18);
    shake(0.8);
    AU.sfx.roar();
    showMsg('THE HOLLOW KING IS ENRAGED!', 2.6);
    burst(b.x + b.w / 2, b.y + b.h / 2, 34, [PAL.amber, PAL.cream, PAL.ink], 260, 120);
  }
  if (b.hp <= 0 && !b.dead) {
    b.dead = true;
    addScore(1000, b.x, b.y - 10);
    hitstop(0.25);
    shake(1);
    AU.sfx.roar();
    AU.sfx.die();
    burst(b.x + b.w / 2, b.y + b.h / 2, 60, [PAL.cream, PAL.amber, PAL.wisp, PAL.ink], 320, 160);
    G.world.enemies.forEach((e) => {
      if (!e.dead) {
        e.dead = true;
        burst(e.x + e.w / 2, e.y + e.h / 2, 12, [PAL.ink, PAL.wisp], 160, 70);
      }
    });
    G.winT = 1.6;
    saveBest();
  }
}
