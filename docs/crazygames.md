# CrazyGames — submission guide for Wisp & the Hollow

> **Status: code-ready, not submitted.** The SDK is integrated and the
> portal build script works. Nobody has created a CrazyGames developer
> account or submitted the game yet — that step needs a human signup
> (see §3). Do the payout pre-check in §5 **before** investing days in
> QA polish: it is the one thing that can block payment for an
> Algeria-based developer.

## 1. What the CrazyGames build is

- **Same game.** One codebase, one `src/`. The portal build is produced
  by `npm run build:crazygames` into `dist-crazygames/` (gitignored):
  `index.html` with the Google Fonts links stripped (portals reject
  external resources in the game build — system fonts are the fallback)
  plus `src/` and `LICENSE`, nothing else. No docs, no other portal's
  branding, no external images/audio/fonts.
- **SDK, guarded.** `src/crazygames.js` loads
  `https://sdk.crazygames.com/crazygames-sdk-v3.js` **only** when the
  game runs on a `*.crazygames.com` host or with `?portal=crazygames`
  (local QA). Everywhere else every call is a silent no-op, so the
  base game can never break because the SDK is absent or blocked.
- **Size:** the portal build is ~100 KB total — far under CrazyGames'
  50 MB initial-download limit and under the 8 MB bar we hold ourselves
  to. Gameplay starts in seconds, not after a loader.

### SDK events wired (in `src/main.js`)

| Game moment | SDK call | Where |
|---|---|---|
| First frame rendered | `game.loadingFinished()` | `frame()` (once) |
| Run starts / resumes | `game.gameplayStart()` | `startGame()`, `togglePause()` resume, Enter / tap restart |
| Pause / game over / win | `game.gameplayStop()` | `togglePause()`, `update()` transitions |
| Win | `game.happytime()` | `update()` win transition |
| Game over / win | midgame ad, throttled to 1 per 90 s, fire-and-forget | `update()` transitions via `CG.showMidgameAd()` |

Ads never block gameplay: `showMidgameAd()` always calls its callback,
even if the SDK failed to load or the ad errors. A rewarded-ad helper
(`CG.showRewardedAd()`) exists in `src/crazygames.js` but is **not**
used — there is no revive/reward mechanic in the game yet.

### Test the portal build locally

```bash
npm run build:crazygames   # builds dist-crazygames/, prints size + checks
npx serve dist-crazygames  # then open http://localhost:3000/?portal=crazygames
```

`?portal=crazygames` forces the SDK load path so you can verify the
guarded loader, `loadingFinished`, and the gameplay events without
deploying anywhere. With no query param, the same build plays with no
SDK at all. Test both. Also test with an ad-blocker on: the game must
still start, play, pause and restart with zero console errors.

## 2. QA checklist (run before submitting)

- [ ] `npm run build:crazygames` passes: size OK, no external URLs
      except the CrazyGames SDK, no other-portal references.
- [ ] Game loads and is playable within 20 seconds on a cold cache.
- [ ] No console errors or failed network requests in the portal build.
- [ ] Title → Start → play → pause → resume → game over → restart,
      all with keyboard **and** touch buttons.
- [ ] Full playthrough possible: all 6 wisps reachable, boss killable,
      win screen shows, best score saves.
- [ ] Works with an ad-blocker enabled (SDK blocked = silent no-op).
- [ ] No external links inside the game canvas or HUD. No other
      portal's name, logo or ads anywhere in the build.
- [ ] Mute button works; game is fully playable muted.
- [ ] Mobile: touch controls fit, no page scroll while playing,
      no horizontal overflow at 360px wide.
- [ ] The game is the version on `main` — no debug code, no TODOs.

## 3. Submission steps (human — developer account required)

1. **Create the account** (free, no game needed): go to
   `developers.crazygames.com`, sign up with an email, complete the
   developer profile. No company is required to start.
2. **Do the payout pre-check first** (§5) — in the Developer Portal go
   to Account → Billing, set Payment Country to **Algeria**, and see
   which methods Tipalti actually offers. Screenshot what you see.
3. **Upload the game:** create a new game, zip `dist-crazygames/`,
   upload the ZIP, fill in title / description / thumbnail / category
   (action-platformer), and submit for QA.
4. **Basic Launch (7–21 days, no monetisation):** CrazyGames tests
   retention with real players. Fix every QA rejection the same day
   it arrives. No revenue is earned during Basic Launch.
5. **Full Launch:** once retention passes, ads turn on and the game
   earns. This is when `gameplayStart` / `gameplayStop` and the
   midgame ads start mattering.
6. **Optional 2-month exclusivity:** CrazyGames offers +50%
   compensation if the game stays exclusive to CrazyGames for 2 months
   after Full Launch. Decide only after seeing Basic Launch numbers —
   exclusivity blocks Poki / GameDistribution / Playgama syndication.

## 4. What CrazyGames pays (from the 3 Dec 2026 research)

- Revenue share is **not published** in CrazyGames' main docs; 2026
  jam terms quoted **60% ads / 70% IAP** to the developer. Plan on
  ~50% and treat any fixed number from a blog as unverified.
- **€100 minimum payout**, invoicing threshold €10. Monthly, NET 60
  on paper, ~10th of the next month in practice.
- Payouts via **Tipalti**: wire transfer, ACH/direct deposit, eCheck,
  PayPal — availability depends on the payment country.
- Realistic earnings: ~€1–5 per 1,000 plays. €100 needs roughly
  20,000–100,000 plays. First payout is 2–6 months after launch.

## 5. Payout pre-check — Algeria (read before submitting)

- **Grey USD does NOT work for Algeria.** Grey gives Algerian
  residents EUR and GBP accounts only, not US accounts — so a US
  ACH/wire payout has nowhere to land. The only Grey route is a
  **EUR wire to a Grey EUR IBAN** (SEPA).
- **Whether Tipalti will offer that is UNVERIFIED.** It must be tested
  in the Developer Portal (Account → Billing, Payment Country =
  Algeria) before counting on CrazyGames as a payout route. If Tipalti
  offers only ACH or PayPal for Algeria, CrazyGames cannot pay into
  Grey — use "Hold Payments" and do not submit until there is a
  working route.
- **PayPal cannot receive in Algeria** (send-only), so PayPal is not
  a fallback. **Wise** cannot hold a balance for Algerian residents.
  **Stripe** is unavailable in Algeria.
- **Working intermediary: Payoneer.** It accepts Algeria and is the
  payout route for itch.io ($5 minimum) — the lowest-threshold
  first-payout path in the whole plan. Payoneer → Algerian
  foreign-currency (devise) bank account is reported working by
  Algerian freelancer guides; one 2026 guide notes no recent official
  Payoneer source confirms it, so confirm with your bank first.
- **Binance P2P to DZD is illegal in Algeria** since Law 25-10
  (24 Jul 2025): 2 months–1 year in prison and/or DZD 200,000–
  1,000,000 fine. Do not plan a payout around it.
- **Paperwork:** register as an auto-entrepreneur (ANAE), open a
  professional foreign-currency account, declare the project to your
  bank before the first payment, and repatriate money the same day
  it lands (Bank of Algeria Reg. 07-01 / 26-02). IFU tax is 0.5% of
  turnover (minimum DZD 10,000/year). This is general information,
  not legal/tax advice — confirm with your bank and ANAE.

## 6. After Full Launch

- Watch the only numbers that matter: plays, % playing ≥3 minutes,
  revenue per 1,000 plays, time to the €100 threshold.
- Below ~$1/1,000 plays: fix retention (first-60-seconds fun) or
  syndicate elsewhere. Above ~$5/1,000: consider the exclusivity
  bonus and a content update (new level/mode) to re-trigger featuring.
- Do not live-service game #1. A quarterly 1–2 day update burst is
  enough; the portfolio (game #2, #3…) is the passive-income vehicle.
