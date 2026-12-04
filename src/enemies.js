// Wisp & the Hollow — enemies.js
// The three enemy archetypes (see docs/GDD.md §1):
//   Crawler — rusher: patrols, winds up (flash + "!"), then charges.
//   Spitter — ranged zoner: rooted, lobs arcing spore blobs.
//   Brute   — armored: slow, frontal shield (see combat.js), attack from behind.
// Also updates Pip's wisp bolts and the Spitters' spores.

import { state } from './core.js';
import { TUN, PAL, GROUND_Y } from './config.js';
import { AU } from './audio.js';
import { overlap, burst } from './utils.js';
import { hurtPlayer, damageEnemy, damageBoss } from './combat.js';

export function updateEnemies(dt) {
  const G = state.G;
  const p = G.player;
  const pcx = p.x + p.w / 2;

  G.world.enemies.forEach((e) => {
    if (e.dead) return;
    e.t += dt;
    if (e.flash > 0) e.flash -= dt;
    const ecx = e.x + e.w / 2;
    const dist = Math.abs(pcx - ecx);
    const sameLevel = Math.abs(p.y - e.y) < 90;

    if (e.type === 'crawler') {
      if (e.state === 'patrol') {
        e.vx = e.face * 55;
        if (e.x < e.home - 110) e.face = 1;
        if (e.x > e.home + 110) e.face = -1;
        if (dist < 210 && sameLevel) { e.state = 'windup'; e.t = 0; e.aggro = true; }
      } else if (e.state === 'windup') {
        e.vx = 0;
        e.face = pcx < ecx ? -1 : 1;
        if (e.t > 0.45) { e.state = 'charge'; e.t = 0; AU.sfx.hit(); }
      } else if (e.state === 'charge') {
        e.vx = e.face * 330;
        if (Math.random() < dt * 14) {
          G.parts.push({ x: ecx, y: e.y + e.h, vx: 0, vy: -20, life: 0.3, t: 0, col: PAL.ink, sz: 2.4, grav: 0 });
        }
        if (e.t > 0.55) { e.state = 'patrol'; e.t = 0; }
      }
      e.x += e.vx * dt;
    } else if (e.type === 'spitter') {
      e.face = pcx < ecx ? -1 : 1;
      e.shootCd -= dt;
      if (dist < 430 && e.shootCd <= 0) {
        e.shootCd = 2.1;
        e.t = 0;
        const flight = 0.95;
        const vx = (pcx - ecx) / flight;
        const vy = -(TUN.grav * 0.32 * flight) / 2 - 60;
        G.spores.push({ x: ecx, y: e.y + 4, vx, vy, life: 2.4 });
        AU.sfx.shoot();
      }
      // Gravity settle onto ground / one-way platforms.
      e.vy += TUN.grav * dt;
      e.y += e.vy * dt;
      let gy = GROUND_Y - e.h;
      G.world.oneways.forEach((s) => {
        if (ecx > s.x && ecx < s.x + s.w && e.y + e.h >= s.y && e.y + e.h <= s.y + 30) gy = Math.min(gy, s.y - e.h);
      });
      G.world.solids.forEach((s) => {
        if (s.dead) return;
        if (ecx > s.x && ecx < s.x + s.w && e.y + e.h >= s.y && e.y + e.h <= s.y + 30) gy = Math.min(gy, s.y - e.h);
      });
      if (e.y > gy) { e.y = gy; e.vy = 0; }
    } else if (e.type === 'brute') {
      const spd = dist < 260 && sameLevel ? 66 : 38;
      e.aggro = dist < 260;
      if (dist > 26) { e.face = pcx < ecx ? -1 : 1; e.vx = e.face * spd; }
      else e.vx = 0;
      if (e.state === 'patrol' && !e.aggro) {
        e.vx = e.face * 34;
        if (e.x < e.home - 90) e.face = 1;
        if (e.x > e.home + 90) e.face = -1;
      }
      e.x += e.vx * dt;
      e.y = GROUND_Y - e.h;
    }
  });

  /* Spores — arcing, dodgeable, die on the ground. */
  for (let i = G.spores.length - 1; i >= 0; i--) {
    const s = G.spores[i];
    s.vy += TUN.grav * 0.32 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.y > GROUND_Y - 6 || s.life <= 0) {
      burst(s.x, Math.min(s.y, GROUND_Y - 4), 6, [PAL.wisp2, '#3E7D3A'], 80, 30);
      G.spores.splice(i, 1);
      continue;
    }
    if (overlap({ x: s.x - 7, y: s.y - 7, w: 14, h: 14 }, G.player)) {
      hurtPlayer(s.x, {});
      G.spores.splice(i, 1);
    }
  }

  /* Player bolts (Pip's wisp shot). */
  for (let j = G.bolts.length - 1; j >= 0; j--) {
    const bl = G.bolts[j];
    bl.x += bl.vx * dt;
    bl.life -= dt;
    G.parts.push({ x: bl.x, y: bl.y, vx: 0, vy: 0, life: 0.22, t: 0, col: PAL.wisp, sz: 3, grav: 0 });
    let consumed = bl.life <= 0;
    if (!consumed) {
      G.world.enemies.forEach((e) => {
        if (!e.dead && !consumed && overlap({ x: bl.x - 6, y: bl.y - 6, w: 12, h: 12 }, e)) {
          damageEnemy(e, 1, bl.x - Math.sign(bl.vx) * 10, false);
          consumed = true;
        }
      });
      const b = G.boss;
      if (b.active && !b.dead && !consumed && overlap({ x: bl.x - 6, y: bl.y - 6, w: 12, h: 12 }, b)) {
        damageBoss(1, bl.x);
        consumed = true;
      }
      G.world.solids.forEach((sd) => {
        if (!sd.dead && sd.x < bl.x && bl.x < sd.x + sd.w && sd.y < bl.y && bl.y < sd.y + sd.h) consumed = true;
      });
    }
    if (consumed) G.bolts.splice(j, 1);
  }
}
