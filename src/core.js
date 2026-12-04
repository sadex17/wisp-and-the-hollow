// Wisp & the Hollow — core.js
// Canvas handle + the single mutable game-state holder.
// Every module reads the current game through `state.G` (set by main.js
// in newGame()) instead of a file-scope global, so the modules stay
// importable in any order without circular dependencies.

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');

/** Mutable holder for the live game object. `state.G` is null until main.js calls newGame(). */
export const state = { G: null };
