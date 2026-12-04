// Wisp & the Hollow — crazygames.js
// CrazyGames SDK (v3) integration, fully guarded: the SDK is only loaded
// when this build is actually running on CrazyGames (or when the URL has
// ?portal=crazygames, for local QA of the portal build). Everywhere else
// — other hosts, local dev — every method below is a silent
// no-op, so the base game can never break because the SDK is absent,
// blocked by an ad-blocker, or slow to load.
//
// SDK surface used (CrazyGames SDK v3):
//   SDK.init()                    -> Promise, resolves when the SDK is ready
//   SDK.game.loadingFinished()    -> call once, after the first frame renders
//   SDK.game.gameplayStart()      -> a run starts / resumes
//   SDK.game.gameplayStop()       -> pause, game over, win
//   SDK.game.happytime()          -> a win / happy moment
//   SDK.ad.requestAd({ adType })  -> 'midgame' (between runs) / 'rewarded'
// Banner ads are configured in the CrazyGames developer dashboard, not
// in code — there is intentionally no banner code here.
// No other portal's SDK, ads or branding may ever be added to this build.

const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';

/** True only on a CrazyGames page or with ?portal=crazygames (local QA). */
export function isCrazyGamesBuild() {
  try {
    const host = window.location.hostname || '';
    if (host.endsWith('crazygames.com') || host.endsWith('crazygames.io')) return true;
    return new URLSearchParams(window.location.search).get('portal') === 'crazygames';
  } catch (e) {
    return false;
  }
}

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector('script[data-cg-sdk]')) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.dataset.cgSdk = '1';
    const done = () => { s.removeEventListener('load', done); s.removeEventListener('error', fail); resolve(); };
    const fail = () => { s.removeEventListener('load', done); s.removeEventListener('error', fail); reject(new Error('CrazyGames SDK failed to load')); };
    s.addEventListener('load', done);
    s.addEventListener('error', fail);
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('CrazyGames SDK load timed out')), 8000);
  });
}

export const CG = {
  enabled: false,
  ready: false,
  _initPromise: null,
  _loadingFinishedSent: false,
  _lastMidgameAd: 0,

  /** Call once at startup. Safe to call on any build — no-ops off-portal. */
  init() {
    if (this._initPromise) return this._initPromise;
    if (!isCrazyGamesBuild()) { this._initPromise = Promise.resolve(false); return this._initPromise; }
    this.enabled = true;
    this._initPromise = loadScriptOnce(SDK_URL)
      .then(() => {
        const sdk = window.CrazyGames && window.CrazyGames.SDK;
        if (!sdk || typeof sdk.init !== 'function') return false;
        return sdk.init().then(() => { this.ready = true; return true; });
      })
      .catch(() => false); /* SDK blocked / offline: the game plays on, ad-free. */
    return this._initPromise;
  },

  _sdk() {
    try {
      const sdk = window.CrazyGames && window.CrazyGames.SDK;
      return this.ready && sdk ? sdk : null;
    } catch (e) { return null; }
  },

  /** Call once, after the first frame has rendered. Queued until ready. */
  loadingFinished() {
    if (!this.enabled || this._loadingFinishedSent) return;
    this._loadingFinishedSent = true;
    this._initPromise.then((ok) => {
      if (!ok) return;
      try { this._sdk().game.loadingFinished(); } catch (e) { /* never break the game */ }
    });
  },

  gameplayStart() {
    if (!this.enabled) return;
    try { const s = this._sdk(); if (s) s.game.gameplayStart(); } catch (e) { /* no-op */ }
  },

  gameplayStop() {
    if (!this.enabled) return;
    try { const s = this._sdk(); if (s) s.game.gameplayStop(); } catch (e) { /* no-op */ }
  },

  happyTime() {
    if (!this.enabled) return;
    try { const s = this._sdk(); if (s) s.game.happytime(); } catch (e) { /* no-op */ }
  },

  /**
   * Midgame (interstitial) ad between runs. Fire-and-forget: the game
   * never waits on it, and the callback always runs even if the ad
   * errors or is blocked. Throttled to one ad per 90 seconds so a
   * player who dies twice in a row is not ad-spammed.
   * @param {() => void} [onDone]
   */
  showMidgameAd(onDone) {
    const done = () => { try { if (onDone) onDone(); } catch (e) { /* no-op */ } };
    if (!this.enabled) { done(); return; }
    if (Date.now() - this._lastMidgameAd < 90000) { done(); return; }
    this._initPromise.then((ok) => {
      if (!ok) { done(); return; }
      try {
        const sdk = this._sdk();
        if (!sdk || !sdk.ad || typeof sdk.ad.requestAd !== 'function') { done(); return; }
        this._lastMidgameAd = Date.now();
        sdk.ad.requestAd({
          adType: 'midgame',
          adFinished: done,
          adError: done,
          adStarted: () => {},
        });
      } catch (e) { done(); }
    });
  },

  /**
   * Rewarded ad — NOT used by the current game (no revive / reward
   * mechanic exists yet). Kept here so a future "watch an ad to revive
   * with 1 heart" feature has one guarded call site. Same contract as
   * showMidgameAd: onDone always runs.
   * @param {() => void} [onDone] called with no argument; check
   *   `rewarded` below — the SDK reports reward via adFinished.
   */
  showRewardedAd(onDone) {
    const done = () => { try { if (onDone) onDone(); } catch (e) { /* no-op */ } };
    if (!this.enabled) { done(); return; }
    this._initPromise.then((ok) => {
      if (!ok) { done(); return; }
      try {
        const sdk = this._sdk();
        if (!sdk || !sdk.ad || typeof sdk.ad.requestAd !== 'function') { done(); return; }
        sdk.ad.requestAd({ adType: 'rewarded', adFinished: done, adError: done, adStarted: () => {} });
      } catch (e) { done(); }
    });
  },
};
