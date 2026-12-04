// Wisp & the Hollow — level.js
// World construction: "The Hollow Woods", three rooms left to right.
//   Room 1 — Safe Onboarding (no pits, no thorns)
//   Room 2 — Escalation (verticality, thorns, one pit, secret wall + bonus wisp)
//   Room 3 — Boss Arena (Hollow King)
// ASCII maps for all three rooms live in docs/GDD.md §3.
// Solids are AABB platforms; oneways are drop-through branch platforms;
// `secret` solids are breakable walls (hp 3, melee only).

import { GROUND_Y } from './config.js';

export function mkEnemy(type, x, baseY) {
  const e = {
    type, x, vx: 0, vy: 0, face: -1,
    state: 'patrol', t: Math.random() * 2, flash: 0,
    dead: false, aggro: false, shootCd: 1 + Math.random(),
  };
  if (type === 'crawler') { e.w = 40; e.h = 26; e.hp = 2; e.y = baseY - 26; e.home = x; }
  if (type === 'spitter') { e.w = 34; e.h = 44; e.hp = 3; e.y = baseY - 44; e.home = x; }
  if (type === 'brute')   { e.w = 52; e.h = 64; e.hp = 6; e.y = baseY - 64; e.home = x; }
  return e;
}

export function mkBoss() {
  return {
    x: 4380, y: GROUND_Y - 132, w: 118, h: 132,
    hp: 30, maxhp: 30, state: 'sleep', t: 0,
    vx: 0, vy: 0, face: -1, flash: 0,
    active: false, phase: 1, summonCd: 0, dead: false,
  };
}

export function buildWorld() {
  const solids = [], oneways = [], thorns = [], crates = [], wisps = [], lanterns = [], enemies = [];

  function S(x, y, w, h, extra) {
    const o = { x, y, w, h };
    if (extra) Object.assign(o, extra);
    solids.push(o);
    return o;
  }
  function OW(x, y, w) { oneways.push({ x, y, w, h: 12 }); }
  function TH(x, w) { thorns.push({ x, y: GROUND_Y - 16, w, h: 16 }); }
  function CR(x, y) { crates.push({ x, y, w: 34, h: 34, hp: 2, dead: false, flash: 0 }); }
  function WI(x, y) { wisps.push({ x, y, taken: false, t: Math.random() * 6 }); }
  function LA(x) { lanterns.push({ x, lit: false }); }

  /* Room 1 — Safe Onboarding */
  S(0, GROUND_Y, 1600, 90);
  S(-40, 0, 40, 540);
  OW(290, 392, 120); OW(560, 332, 110); OW(900, 382, 130);
  CR(612, GROUND_Y - 34); CR(652, GROUND_Y - 34);
  WI(615, 292); WI(965, 338);
  LA(1420);
  enemies.push(mkEnemy('crawler', 1120, GROUND_Y));

  /* Room 2 — Escalation */
  S(1600, GROUND_Y, 750, 90);
  S(2500, GROUND_Y, 900, 90);
  OW(1750, 392, 120); OW(1950, 322, 120); OW(2250, 262, 110); OW(2740, 342, 120);
  TH(2030, 110); TH(2900, 100);
  WI(2305, 218); WI(2800, 298); WI(3300, 424);
  LA(1700);
  S(3220, 386, 26, 84, { secret: true, hp: 3, dead: false, flash: 0 });
  enemies.push(mkEnemy('crawler', 1850, GROUND_Y));
  enemies.push(mkEnemy('spitter', 1995, 322));
  enemies.push(mkEnemy('brute', 2650, GROUND_Y));
  enemies.push(mkEnemy('spitter', 3060, GROUND_Y));

  /* Room 3 — Boss Arena */
  S(3400, GROUND_Y, 1400, 90);
  S(4800, 0, 40, 540);
  OW(3560, 332, 130); OW(4250, 332, 130);
  WI(3625, 288);
  LA(3500);

  return { solids, oneways, thorns, crates, wisps, lanterns, enemies };
}
