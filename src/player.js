// Wisp & the Hollow — player.js
// Milo's controller: run (acceleration + friction), jump (coyote time,
// jump buffer, variable height), double jump (unlocked at 3 wisps),
// dash with i-frames, strap swing, Pip's wisp shot, drop-through platforms,
// collision, pickups, checkpoints, thorns and pits.

import { state } from './core.js';
import { TUN, PAL, GROUND_Y, WORLD_W, VH } from './config.js';
import { AU } from './audio.js';
import { keyDown, keyPressed } from './input.js';
import { overlap, burst, floatText, addScore, shake, showMsg } from './utils.js';
import { hurtPlayer, respawnAtCheckpoint, playerAttackHit } from './combat.js';

export function updatePlayer(dt) {
  const G = state.G;
  const p = G.player;
  const W = G.world;
  p.animT += dt;
  if (p.invuln > 0) p.invuln -= dt;
  if (p.atkCd > 0) p.atkCd -= dt;
  if (p.shootCd > 0) p.shootCd -= dt;
  if (p.dashCd > 0) p.dashCd -= dt;
  if (p.dropT > 0) p.dropT -= dt;
  if (p.atkT > 0) p.atkT -= dt;
  if (p.coyote > 0) p.coyote -= dt;
  if (p.jbuf > 0) p.jbuf -= dt;
  if (keyPressed('jump')) p.jbuf = TUN.buffer;

  const move = (keyDown('right') ? 1 : 0) - (keyDown('left') ? 1 : 0);

  /* Dash — full i-frames for its whole duration. */
  if (keyPressed('dash') && p.dashCd <= 0 && p.dashT <= 0) {
    p.dashT = TUN.dashTime;
    p.dashCd = TUN.dashCd;
    p.vx = (move !== 0 ? move : p.face) * TUN.dashSpeed;
    p.vy = 0;
    AU.sfx.dash();
    burst(p.x + p.w / 2, p.y + p.h / 2, 8, [PAL.wisp, PAL.cream], 90, 10);
  }
  if (p.dashT > 0) {
    p.dashT -= dt;
    G.parts.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, vx: 0, vy: 0, life: 0.28, t: 0, col: PAL.wisp, sz: 9, grav: 0 });
  } else {
    if (move !== 0) { p.vx += move * TUN.accel * dt; p.face = move; }
    else {
      const s = Math.sign(p.vx);
      p.vx -= s * TUN.fric * dt;
      if (Math.sign(p.vx) !== s) p.vx = 0;
    }
    p.vx = Math.max(-TUN.run, Math.min(TUN.run, p.vx));
    p.vy += TUN.grav * dt;
    if (p.vy > 900) p.vy = 900;
  }

  /* Jump — coyote time, buffer, variable height, double jump at 3 wisps. */
  if (p.jbuf > 0) {
    if (p.onGround || p.coyote > 0) {
      p.vy = -TUN.jumpV; p.jbuf = 0; p.coyote = 0; p.jumps = 1; p.squash = -0.25;
      AU.sfx.jump();
    } else if (G.doubleJump && p.jumps < 2) {
      p.vy = -TUN.jumpV * 0.92; p.jbuf = 0; p.jumps = 2; p.squash = -0.25;
      AU.sfx.djump();
      burst(p.x + p.w / 2, p.y + p.h, 14, [PAL.wisp, PAL.wisp2], 120, -10);
    }
  }
  if (!keyDown('jump') && p.vy < -240) p.vy = -240; // variable jump height

  if (keyPressed('down')) p.dropT = 0.22;

  /* Attack + shoot. */
  if (keyPressed('atk') && p.atkCd <= 0) {
    p.atkT = 0.22; p.atkCd = 0.3;
    AU.sfx.swing();
    playerAttackHit();
  }
  if (keyPressed('shoot') && p.shootCd <= 0) {
    p.shootCd = TUN.boltCd;
    AU.sfx.shoot();
    G.bolts.push({ x: p.x + p.w / 2 + p.face * 16, y: p.y + 16, vx: p.face * TUN.boltSpeed, life: 1.1 });
  }

  /* Integrate + collide. */
  const wasGround = p.onGround;
  const prevVy = p.vy;
  p.x += p.vx * dt;
  W.solids.forEach((s) => {
    if (s.dead) return;
    if (overlap(p, s)) {
      if (p.vx > 0) p.x = s.x - p.w;
      else if (p.vx < 0) p.x = s.x + s.w;
      p.vx = 0;
    }
  });
  p.x = Math.max(0, Math.min(WORLD_W - p.w, p.x));

  p.y += p.vy * dt;
  p.onGround = false;
  W.solids.forEach((s) => {
    if (s.dead) return;
    if (overlap(p, s)) {
      if (p.vy > 0 && p.y + p.h - s.y < 26) {
        p.y = s.y - p.h;
        if (!wasGround && prevVy > 320) {
          AU.sfx.land(); p.squash = 0.3;
          burst(p.x + p.w / 2, p.y + p.h, 5, [PAL.cream], 70, 10);
        }
        p.vy = 0; p.onGround = true;
      } else if (p.vy < 0) { p.y = s.y + s.h; p.vy = 0; }
    }
  });
  if (p.vy >= 0 && p.dropT <= 0) {
    W.oneways.forEach((s) => {
      const feet = p.y + p.h;
      if (p.x + p.w > s.x + 2 && p.x < s.x + s.w - 2 && feet >= s.y && feet <= s.y + 16 + p.vy * dt + 2) {
        p.y = s.y - p.h;
        if (!wasGround && prevVy > 320) { AU.sfx.land(); p.squash = 0.3; }
        p.vy = 0; p.onGround = true;
      }
    });
  }
  if (p.onGround) { p.coyote = TUN.coyote; p.jumps = 0; }
  if (p.squash > 0) p.squash = Math.max(0, p.squash - dt * 2.2);
  if (p.squash < 0) p.squash = Math.min(0, p.squash + dt * 2.2);

  /* Thorns. */
  if (!p.dead) {
    W.thorns.forEach((t) => {
      if (overlap(p, t)) {
        if (hurtPlayer(t.x + t.w / 2, { thorn: true })) p.y = GROUND_Y - p.h - 30;
      }
    });
  }

  /* Pits. Guarded by !p.dead: without it, a player who dies in a pit
     re-runs this block every frame, hp goes deeply negative and
     G.winT is reset to 1.0 forever, so the game-over screen never
     appears (soft-lock, found while recording preview videos). */
  if (!p.dead && p.y > VH + 160) {
    p.hp--;
    AU.sfx.hurt();
    shake(0.5);
    if (p.hp <= 0) { p.dead = true; G.winT = 1.0; }
    else { respawnAtCheckpoint(); showMsg('The Hollow spits you back out… −1 heart', 2); }
  }

  /* Lost Wisps. A dead player cannot collect (no pickup during the
     1.1 s death window). */
  if (!p.dead) W.wisps.forEach((wsp) => {
    if (wsp.taken) return;
    wsp.t += dt;
    const dx = (p.x + p.w / 2) - wsp.x;
    const dy = (p.y + p.h / 2) - wsp.y;
    if (dx * dx + dy * dy < 34 * 34) {
      wsp.taken = true;
      G.wispsGot++;
      addScore(100, wsp.x, wsp.y - 16);
      AU.sfx.pickup();
      burst(wsp.x, wsp.y, 18, [PAL.wisp, PAL.wisp2, PAL.cream], 160, 40);
      if (G.wispsGot === 3 && !G.doubleJump) {
        G.doubleJump = true;
        showMsg('Pip glows brighter — DOUBLE JUMP unlocked! (jump again in mid-air)', 3.4);
        AU.sfx.unlock();
      } else {
        showMsg('Lost Wisp found! ' + G.wispsGot + ' / 6', 1.8);
      }
    }
  });

  /* Lanterns / checkpoints. */
  W.lanterns.forEach((l) => {
    if (!l.lit && Math.abs((p.x + p.w / 2) - l.x) < 46) {
      l.lit = true;
      G.checkpoint.x = l.x - 14;
      burst(l.x, GROUND_Y - 56, 12, [PAL.amber, PAL.cream], 110, 50);
      floatText(l.x, GROUND_Y - 96, 'CHECKPOINT', PAL.amber);
      AU.sfx.pickup();
    }
  });

  /* Enemy contact. */
  if (!p.dead) {
    W.enemies.forEach((e) => {
      if (e.dead) return;
      if (overlap(p, e)) hurtPlayer(e.x + e.w / 2, {});
    });
    const b = G.boss;
    if (b.active && !b.dead && overlap(p, b)) hurtPlayer(b.x + b.w / 2, {});
  }

  /* Pip follow. */
  const pip = G.pip;
  pip.t += dt;
  const tx = p.x - p.face * 20;
  const ty = p.y - 16 + Math.sin(pip.t * 3) * 4;
  pip.x += (tx - pip.x) * Math.min(1, dt * 7);
  pip.y += (ty - pip.y) * Math.min(1, dt * 7);
  if (Math.random() < dt * 6) {
    G.parts.push({ x: pip.x, y: pip.y + 6, vx: (Math.random() - 0.5) * 20, vy: 14, life: 0.5, t: 0, col: PAL.wisp, sz: 1.8, grav: 0 });
  }

  /* Boss trigger — crossing the arena line wakes the Hollow King.
     A dead corpse sliding past must not wake him. */
  if (!p.dead && !G.bossStarted && p.x > 3760) {
    G.bossStarted = true;
    G.boss.active = true;
    G.boss.state = 'idle';
    G.boss.t = 1;
    AU.sfx.roar();
    shake(0.7);
    showMsg('THE HOLLOW KING AWAKENS', 2.6);
  }
}
