// Wisp & the Hollow — core.js
// Canvas handle + the single mutable game-state holder.
// Every module reads the current game through `state.G` (set by main.js
// in newGame()) instead of a file-scope global, so the modules stay
// importable in any order without circular dependencies.
//
// HD rendering: the canvas backing store is 2x the logical 960x540
// viewport (1920x1080) while CSS still displays it at 100% width, so
// every ink stroke is supersampled and stays crisp on large screens.
// art.js applies `ctx.setTransform(HD, 0, 0, HD, 0, 0)` each frame, so
// all game code keeps drawing in logical 960x540 coordinates.

export const HD = 2;
export const cv = document.getElementById('game');
cv.width = 960 * HD;
cv.height = 540 * HD;
export const ctx = cv.getContext('2d');

/** Mutable holder for the live game object. `state.G` is null until main.js calls newGame(). */
export const state = { G: null };
