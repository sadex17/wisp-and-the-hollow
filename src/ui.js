// Wisp & the Hollow — ui.js
// DOM chrome around the canvas: Sound toggle, Fullscreen, Pause.
// Touch buttons live in input.js (they feed the game loop); these three
// buttons are page UI, so they live here. No game logic.

import { AU } from './audio.js';

/**
 * @param {{ onTogglePause: () => void }} callbacks
 */
export function initUI(callbacks) {
  const btnSound = document.getElementById('btnSound');
  const btnFull = document.getElementById('btnFull');
  const btnPause = document.getElementById('btnPause');

  btnPause.addEventListener('click', () => {
    AU.init();
    callbacks.onTogglePause();
  });
  btnSound.addEventListener('click', function () {
    AU.init();
    AU.muted = !AU.muted;
    if (AU.master) AU.master.gain.value = AU.muted ? 0 : 0.5;
    this.textContent = AU.muted ? '🔇 Sound: Off' : '🔊 Sound: On';
  });
  // Note: btnFull is stripped from the CrazyGames portal build (CrazyGames
  // provides fullscreen itself and prohibits custom fullscreen buttons),
  // so guard it here - the base game keeps the button, the portal build
  // simply has no element to wire up.
  if (btnFull) btnFull.addEventListener('click', () => {
    const el = document.querySelector('.game-frame');
    if (el.requestFullscreen) el.requestFullscreen();
    else {
      const cv = document.getElementById('game');
      if (cv.requestFullscreen) cv.requestFullscreen();
    }
  });
}
