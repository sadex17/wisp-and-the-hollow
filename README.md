# 🌿 Wisp & the Hollow

> **The Hollow stole the town's light.** Milo — a small kid in a cream crescent tee who carries a white skull mask and a backpack — crosses the Hollow Woods with **Pip**, a bright-green wisp riding in that backpack. Together they recover the **6 Lost Wisps** and face the **Hollow King**.

A hand-drawn, horror-cute **action-platformer** that runs entirely in the browser. Every character, enemy and sound is drawn and synthesised in code — **no image files, no audio files, no dependencies, no build step**.

![Game](https://img.shields.io/badge/playable-in%20browser-8FE388) ![Stack](https://img.shields.io/badge/HTML5%20Canvas-vanilla%20JS-F2E8C9) ![License](https://img.shields.io/badge/license-MIT-6E8B7A)

## ▶️ Play it

Open `index.html` via a local static server (ES modules need `http://`, not `file://` — see below), or play the hosted demo linked from the repository description.

**What you get in the vertical slice:** 3 connected rooms, 6 Lost Wisps, double jump unlocked at 3 wisps, 3 enemy archetypes (charging Shadow Crawler, lobbing Spore Spitter, shielded Husk Brute), a secret breakable wall with a bonus wisp, checkpoints, and a two-phase Hollow King boss fight. Best score is saved on your device.

## 🎮 How to play

| Input | Action |
|---|---|
| **A / D** or **← / →** | Move |
| **Space / W / ↑** | Jump — hold for higher; jump again mid-air after 3 wisps |
| **J / X** | Backpack-strap swing (melee — the only thing that breaks crates and the secret wall) |
| **L** | Pip's wisp shot (ranged) |
| **K / C** | Dash — full i-frames, 1s cooldown |
| **S / ↓** | Drop through one-way branch platforms |
| **P / Esc** | Pause · **Enter** to start / restart |

**On a phone:** touch buttons appear automatically below the game — move, drop, shoot, dash, attack, jump.

**Tips:** thorns and pits cost 1 heart. Brutes block frontal hits — get behind them or drop on them from above. The King's slam is telegraphed by a pink shadow: dash through it.

## 🚀 Run locally

```bash
# any static server works — pick one:
python3 -m http.server 8000
# or
npx serve .
# or
npm start
```

Then open <http://localhost:8000> — do **not** open `index.html` directly with `file://`, ES module imports will be blocked by the browser.

## 🧱 Project structure

```
wisp-and-the-hollow/
├── index.html          # Thin shell: canvas, buttons, touch bar, controls strip
├── src/
│   ├── main.js         # Entry point: game object, state machine, frame loop
│   ├── config.js       # Tuning knobs, palette, rooms (change values here)
│   ├── core.js         # Canvas handle + shared game-state holder
│   ├── input.js        # Keyboard + touch input (no game logic)
│   ├── level.js        # World builder: 3 rooms, enemies, boss, pickups
│   ├── player.js       # Milo: run/jump/dash/attack, collision, pickups
│   ├── enemies.js      # Crawler / Spitter / Brute AI + bolts & spores
│   ├── boss.js         # Hollow King FSM: slam, summon, enraged spin
│   ├── combat.js       # All damage: hurt, melee arc, Brute shield, boss HP
│   ├── art.js          # All procedural Canvas drawing + HUD + screens
│   ├── audio.js        # Procedural WebAudio: pad, combat layer, all SFX
│   ├── ui.js           # Sound / fullscreen / pause buttons
│   └── style.css       # Page + game-shell styling
├── docs/
│   └── GDD.md          # Full Game Design Document (concept → tuning knobs)
├── assets/
│   └── README.md       # HD art upgrade plan (sprite sheets, same style)
├── LICENSE
├── package.json
└── .gitignore
```

## 🛠️ Tech stack

- **HTML5 Canvas + vanilla JavaScript (ES modules)** — zero dependencies, zero build step, runs anywhere a browser runs.
- **Procedural art** — Milo, Pip, enemies and the boss are Canvas paths with ink outlines (`src/art.js`).
- **Procedural audio** — WebAudio oscillators + filtered noise; adaptive exploration/combat layers (`src/audio.js`).
- **Game feel** — coyote time, jump buffering, variable jump height, hit-stop, trauma-based screen shake, squash & stretch, particles, dash trails.

## 🗺️ Roadmap

- [x] Vertical slice: 3 rooms, 6 wisps, 3 enemies, 2-phase boss — **done, playable**
- [ ] **HD art upgrade** — replace procedural drawings with hand-drawn sprite sheets in the same sage / cream / charcoal / wisp-green style (see `assets/README.md`)
- [ ] **CrazyGames** — integrate the CrazyGames SDK (ads, gameplay events), submit for QA
- [ ] **Poki** — submit for curation once retention is proven (≥25% play 3+ min)
- [ ] **itch.io** — free browser build with donations, downloadable build for sale
- [ ] **GameDistribution / Playgama** — non-exclusive syndication for ad revenue
- [ ] Soundtrack: replace the procedural pad with a recorded acoustic track (same mood)

## 📖 Design document

The full GDD — concept, core loops, player kit, juice checklist, enemy roster, palette, ASCII level maps, audio plan and tuning knobs — lives in [`docs/GDD.md`](docs/GDD.md).

## 👤 Credits

- Game design, code, art and audio — the developer (see repository owner).
- Character concept — original hand-drawn character sheet (spiky-haired kid, skull mask, green wisp companion).

## 📄 License

MIT — see [LICENSE](LICENSE).
