// Wisp & the Hollow — input.js
// Keyboard + touch input. No game logic lives here: state transitions
// (start / pause) are delivered through the callbacks passed to initInput()
// by main.js, which keeps this module free of circular imports.
//
// Keyboard map (also listed in index.html and README.md):
//   A / D or ← / →  move · Space / W / ↑  jump (hold = higher)
//   J / X  strap swing · L  Pip wisp shot · K / C  dash
//   S / ↓  drop through one-way platforms · P / Esc  pause · Enter  start

import { AU } from './audio.js';
import { state } from './core.js';

const keys = {};
const pressed = {};

const KEYMAP = {
  left:  ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump:  ['Space', 'KeyW', 'ArrowUp'],
  atk:   ['KeyJ', 'KeyX'],
  shoot: ['KeyL'],
  dash:  ['KeyK', 'KeyC'],
  down:  ['KeyS', 'ArrowDown'],
};

export function keyDown(action) {
  for (const code of KEYMAP[action]) if (keys[code]) return true;
  return false;
}

export function keyPressed(action) {
  for (const code of KEYMAP[action]) if (pressed[code]) return true;
  return false;
}

/** Consumed once per frame by the main loop (see main.js). */
export function clearPressed() {
  for (const k in pressed) delete pressed[k];
}

let callbacks = { onEnter: () => {}, onTogglePause: () => {}, onStart: () => {} };

export function initInput(cb) {
  callbacks = { ...callbacks, ...cb };

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      pressed[e.code] = true;
      AU.init();
    }
    keys[e.code] = true;
    if (e.code === 'Enter') callbacks.onEnter();
    if (e.code === 'KeyP' || e.code === 'Escape') callbacks.onTogglePause();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  bindTouch('tLeft', 'ArrowLeft');
  bindTouch('tRight', 'ArrowRight');
  bindTouch('tJump', 'Space');
  bindTouch('tAtk', 'KeyJ');
  bindTouch('tDash', 'KeyK');
  bindTouch('tShoot', 'KeyL');
  bindTouch('tDown', 'ArrowDown');
}

function bindTouch(id, code) {
  const el = document.getElementById(id);
  if (!el) return;
  const on = (e) => {
    e.preventDefault();
    AU.init();
    el.classList.add('on');
    if (!keys[code]) pressed[code] = true;
    keys[code] = true;
    if (state.G && state.G.state === 'title') callbacks.onStart();
  };
  const off = (e) => {
    e.preventDefault();
    el.classList.remove('on');
    keys[code] = false;
  };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointerleave', off);
  el.addEventListener('pointercancel', off);
}
