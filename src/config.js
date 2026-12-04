// Wisp & the Hollow — config.js
// Single source of truth for tuning knobs, palette and world constants.
// Values mirror docs/GDD.md (Phase 5 — Tuning Knobs). Change them here,
// not scattered through the gameplay code.

export const VW = 960;
export const VH = 540;
export const WORLD_W = 4800;
export const GROUND_Y = 470;

/** Tuning knobs — see GDD §5 for what each one changes. */
export const TUN = {
  grav: 1800,       // px/s^2
  run: 260,         // px/s max horizontal speed
  accel: 2400,      // px/s^2
  fric: 2600,       // px/s^2
  jumpV: 620,       // px/s — ~107px jump height
  coyote: 0.10,     // s — grace period after running off an edge
  buffer: 0.12,     // s — pre-pressed jumps fire on landing
  dashSpeed: 520,   // px/s
  dashTime: 0.16,   // s — full i-frames during the dash
  dashCd: 1.0,      // s
  meleeRange: 50,   // px arc
  boltSpeed: 420,   // px/s
  boltCd: 0.35,     // s
};

export const PAL = {
  sage: '#A9BCA3',
  teal: '#6E8B7A',
  tealD: '#4E6B5C',
  cream: '#F2E8C9',
  cream2: '#FBF6E3',
  ink: '#23232B',
  hair: '#17171C',
  skin: '#F6E3CE',
  wisp: '#8FE388',
  wisp2: '#5FBF5A',
  pink: '#E58AA0',
  amber: '#E8B34B',
};

/** The three rooms of "The Hollow Woods", left to right. */
export const ROOMS = [
  { x: 0,    w: 1600, name: 'Room 1 · Hollow Woods Edge' },
  { x: 1600, w: 1800, name: 'Room 2 · The Climb' },
  { x: 3400, w: 1400, name: 'Room 3 · Hollow King Arena' },
];
