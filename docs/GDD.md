# Wisp & the Hollow — Game Design Document

> **The pitch:** The Hollow has stolen the town's light. **Milo**, a small kid in a cream crescent tee who carries a white skull mask and a backpack, crosses the Hollow Woods with **Pip**, a bright-green wisp riding in that backpack. Together they recover the **6 Lost Wisps** and face the **Hollow King** — a giant skull that hoards the light for itself.
>
> **Tags:** horror-cute · hand-drawn ink style · action-platformer · HTML5 Canvas · vanilla JS · zero assets
>
> Everything in this game — Milo's spiky hair, the skull mask, Pip, every enemy, every sound — is drawn and synthesised in code. No image files, no audio files. The playable game (`index.html` + `src/`) is the real vertical slice described here: 3 rooms, 6 wisps, 3 enemy archetypes, 1 two-phase boss.

---

## Phase 1 — Game Design

### Concept & hook

A small kid with a skull mask is not scary — he's *borrowing* scary. The hook is the contrast: horror-cute art, genuinely tight action. Milo looks fragile; his kit is not. The skull mask is his courage prop, Pip is his light, and every Lost Wisp you recover literally brightens the woods — by the boss room, the lanterns you've relit stay lit behind you.

### Core loop

| Scale | Loop |
|---|---|
| **Seconds** | Run → jump → swing the backpack strap or let Pip shoot → dash through danger → grab a wisp. Every verb has feedback: squash on landing, a strap *whoosh*, hit-stop on contact, particles on every pickup. |
| **Minutes** | Clear a room: learn its enemies, find its wisps, light its checkpoint lantern, open the way forward. Room 2 hides a bonus wisp behind a breakable wall for players who poke at the scenery. |
| **Macro** | 6 wisps across 3 rooms. At **3 wisps** Pip grows strong enough to grant a **double jump** — earlier ledges become reachable. Then the Hollow King, in two phases. Score rewards exploration, not just survival. |

### Player kit — Milo & Pip

| Ability | Design |
|---|---|
| **Run** | Acceleration + friction, not instant velocity. Milo leans into runs and skids to a stop — small body, big momentum, readable silhouette. |
| **Jump** | Coyote time `0.10s`, jump buffer `0.12s`, variable height (release early = short hop). Forgiving on purpose: the challenge is enemies, not the jump button. |
| **Double jump** | Unlocked at **3 wisps**. Pip flashes and Milo gets a mid-air hop with a green ring burst — the unlock is Pip's power, not a menu item. |
| **Dash** | `K / C`. Fast horizontal burst, **i-frames** for its whole duration, 1s cooldown, ghost-trail afterimages. The answer to the Crawler's charge and the King's spin. |
| **Strap swing (melee)** | `J / X`. Milo swings his backpack strap in a wide arc. Short range, fast, knocks enemies back. The only thing that breaks crates and the secret wall. |
| **Wisp shot (ranged)** | `L`. Pip pops out of the backpack and spits a glowing wisp bolt. Safe damage at range — but the Brute's shield eats it from the front. |
| **Drop-through** | `S / ↓` while standing on a one-way platform drops Milo through it. Essential in Room 2's vertical shaft. |

### Juice checklist — all implemented in the game

- ✦ **Hit-stop** — 60–90ms freeze on melee hits and enemy deaths; longer on boss phase change.
- ✦ **Screen shake** — trauma-based; small on hits, big on the King's skull slam.
- ✦ **Squash & stretch** — Milo stretches on jump, squashes on land; Pip is a permanent squash-and-stretch blob.
- ✦ **Particles** — leaf bursts, wisp sparkles, enemy death puffs, slam dust rings.
- ✦ **Trails** — dash afterimages, wisp-bolt glow trail, Pip's bobbing sparkle trail.
- ✦ **Animations** — state-driven: Idle / Run / Jump / Fall / Attack / Hurt / Death, plus Pip's follow-and-hide behaviour (ducks into the backpack when Milo is hurt).

### Enemy roster

#### Shadow Crawler — Rusher · tests reactions

A low black blob with too many legs and two white eyes. Patrols slowly — then winds up, flashes, and **charges**. Sidestep it, dash through it, or bop it mid-charge. 2 HP.

#### Spore Spitter — Ranged zoner · tests positioning

A rooted plant-thing that puffs its cheeks and **lobs arcing green spore blobs**. The blobs are slow and dodgeable; the Spitter is defenceless up close. 3 HP.

#### Husk Brute — Armored · tests routing

A big shambling husk carrying a bark shield. **Frontal attacks clang off** — get behind it, drop on it from a platform, or dash through and swing. Slow, heavy, 6 HP.

#### The Hollow King — Boss · tests everything

A giant skull on a cloak of shadow, wearing the stolen light like a crown. **Phase 1:** telegraphed skull slams (watch the shadow, then the shake) and summons Crawlers. **Phase 2 (below 50%):** enraged — faster slams and a spinning skull charge across the arena. Dash i-frames are the key to both. 30 HP.

---

## Phase 2 — Art Direction

Hand-drawn horror-cute: flat colours, soft dark ink outlines on everything, nothing glossy. The rule of the palette is **value separation** — the playable layer is always the darkest or brightest thing on screen, the background always sits in the sage middle.

### Palette

| Swatch | Name / use | Hex |
|---|---|---|
| Sage | Sky / far woods | `#A9BCA3` |
| Deep teal-grey | Midground | `#6E8B7A` |
| Cream | Milo's tee, UI paper | `#F2E8C9` |
| Charcoal | Ink, pants, UI | `#23232B` |
| Black | Milo's hair | `#17171C` |
| Wisp green | Pip, pickups | `#8FE388` |
| Wisp deep | Pip shading | `#5FBF5A` |
| Pink accent | Shoe soles | `#E58AA0` |
| Amber | Lanterns, warnings | `#E8B34B` |

### Visual hierarchy

| Layer | Contents & treatment |
|---|---|
| **Background** | Three parallax layers: sage sky gradient, far tree silhouettes (0.2×), nearer twisted trees (0.5×). Desaturated, no outlines. A soft vignette darkens the corners so the centre always reads first. |
| **Midground** | Interactive architecture in teal-grey: platforms, doors, lanterns, crates. Outlined, but lighter ink than the foreground so it never competes with characters. |
| **Foreground** | Milo, Pip, enemies, pickups, hazards. Full charcoal ink outlines, the palette's extremes (cream, black, bright wisp green). Thorns get amber tips — danger is the only thing allowed to be warm. |

### Tileset & props

Mossy ground · one-way branch platforms · thorn hazards · breakable crates · wisp lanterns (checkpoints) · room doors · breakable secret wall.

Post plan, all done in-canvas: parallax, vignette, lantern glow (radial light pools), hurt flash, and a subtle paper-grain overlay on the page itself. No shaders, no image files — every shape is a Canvas path with an ink stroke.

### HD art system (v0.2.0 — shipped)

The procedural art is now HD, not a stand-in. Full spec in `assets/README.md`; the short version:

- **2× supersampling:** canvas backing store 1920×1080 (`src/core.js` `HD = 2`), context scaled 2× every frame in `render()`. Game code still draws in logical 960×540.
- **Milo poses:** idle bob, 4-frame run cycle (10 fps), jump tuck, fall, attack swing, hurt flash — pose derived from physics state in `miloPose()`. Plus eye-blink every ~3 s, hair highlight strands, double-jump rim light, shoe laces, tee shading.
- **Pip:** glow halo, squash-and-stretch, wisp tail.
- **Enemies/boss:** ground shadows, crown glow, phase-2 pink eyes.
- **Background:** 3 parallax layers (0.12× / 0.3× / 0.55×) + foreground grass strip (1.15×), moon glow, god-rays, glowing fireflies, moss/pebble ground detail.
- **Particles:** shaped — wisp sparks are 4-point stars, ink bursts are tumbling leaf diamonds.
- The hand-drawn PNG sprite sheets in `assets/README.md` remain the next art step; they must match these poses frame-for-frame so the silhouette and feel do not change.

---

## Phase 3 — Level Design: "The Hollow Woods" (vertical slice)

One level, three rooms, connected left-to-right by doors. The camera follows with look-ahead in the facing direction, a soft deadzone, and clamping to the current room's bounds — it never shows the void past a room edge.

### Room 1 — Safe Onboarding

No death pits, no thorns. Signs teach by placement: a crate sits exactly where a first-time player will try the attack button, the first wisp floats over a small step, and the single Crawler patrols a wide flat so its charge is easy to read. Two wisps, one checkpoint lantern.

```
ROOM 1 — SAFE ONBOARDING  ( # ground  = one-way  W wisp  C crate  E crawler  L lantern  D door )

        W                          W
  P   _____        C   C        _______        E            L          D
 ______/   \______/‾‾‾\________/       \________/‾‾‾‾‾‾‾‾‾‾\__________/          
 #############################################################################
```

### Room 2 — Escalation

Verticality and combinations: a Spitter guards a climb, a Brute patrols under the one-way branches (drop on it, or dash through), thorns line the floor gaps, and the cracked wall on the lower right hides a **secret alcove with the bonus wisp** — swing the wall to break it. Three wisps, one checkpoint, first real pit.

```
ROOM 2 — ESCALATION  ( T thorns  S spitter  B brute  X cracked wall  * secret )

                 W            S                    W
              _______        ______               _______        [alcove]
        W           \      /      \      B               \      ┌────────┐
  _____/‾‾‾\_________\____/        \________    __________\_____│ W  *   │
 /          \              TTT          pit  \  /   TTT          │        │ X
 ############\______________^^^__________####\/####__^^^_________└────────┘
 #############################################################################
```

### Room 3 — Boss Arena: The Hollow King

A wide flat arena with two high branch platforms — the safe spots during the slam, and the way to land hits on the King's skull. The last wisp sits on the left platform: grab it before the fight, or risk it mid-fight. The King enters with a roar and a slam the moment you cross the arena line.

```
ROOM 3 — BOSS ARENA  ( K Hollow King  W wisp )

        W                                             crown of stolen light
     _______                            K  K  K           ___/\___
                                       (  ◉   ◉  )       /  KING   \
   D      L                             \  _____  /       (  SKULL  )
 ______/‾‾‾\____________________________\/       \_______/_________\___________
 #############################################################################
```

### Pacing rules

- Every new threat appears alone first (Crawler → Spitter → Brute), then in pairs in Room 2.
- Thorns cost 1 heart and knock you back to solid ground — they teach, they don't kill runs.
- Pits cost 1 heart and respawn you at the last lit lantern. Death (0 hearts) restarts the run with score reset; best score is kept.
- The double-jump unlock at 3 wisps lands mid-Room-2, exactly where the high wisp starts taunting you.

---

## Phase 4 — Audio (all procedural WebAudio, no files)

### Adaptive soundscape

A soft exploration pad — two detuned triangle waves through a low-pass filter, breathing slowly — plays everywhere. When an enemy aggros or the boss is active, a faster combat layer fades in: a quiet pulsing bass and a higher shimmer. It fades back out when the room calms down. Toggle with the Sound button.

### SFX blueprint

Jump (rising blip) · land (soft thud) · strap swing (filtered noise whoosh) · wisp shot (bright pew) · hit (crunch) · enemy death (puff + descending blip) · wisp pickup (two-note chime) · hurt (harsh buzz) · boss roar (sawtooth growl with vibrato) · UI click. Every one is an oscillator/noise burst shaped in code — the whole soundtrack is in `src/audio.js`.

---

## Phase 5 — Tuning Knobs (the exact values the game runs on)

All values live in one place: `src/config.js` (`TUN`).

| Knob | Value | What it changes |
|---|---|---|
| Gravity | `1800 px/s²` | Fall weight. Lower = floatier, more Ghibli; higher = snappier, more Hollow Knight. |
| Run speed | `260 px/s` | Max horizontal speed, reached via 2400 px/s² acceleration. |
| Jump force | `620 px/s` | ≈107px jump height — just over 3 tiles, tuned so Room 2's branches need the double jump only for the bonus wisp. |
| Coyote time | `0.10 s` | Grace period to jump after running off an edge. |
| Jump buffer | `0.12 s` | Pre-pressed jumps fire on landing. |
| Dash | `520 px/s · 0.16 s · cooldown 1.0 s` | Full i-frames during the dash. Cooldown shown as Pip's glow dimming. |
| Player health | `3 hearts` | Thorns, hits and pits each cost 1. 1.2s invulnerability after any hurt. |
| Melee | `46px arc · 0.22 s · 1 dmg` | Strap swing. Kills: Crawler ×2, Spitter ×3, Brute ×6 (back/above only). |
| Wisp shot | `420 px/s · 1 dmg · 0.35 s cooldown` | Pip's bolt. Same damage as melee, traded for range and no knockback. |
| Boss HP | `30 · phase 2 at 15` | About 2–3 minutes for a first clear. Hard, but every attack is telegraphed. |
| Scoring | `Wisp 100 · Crawler 50 · Spitter 75 · Brute 100 · Crate 10 · King 1000` | Best score is saved on this device and shown on the title screen. |

### How to play

Click/tap the game and press **Enter** (or tap Start). Move with **A**/**D**, jump with **Space**, swing with **J**, shoot with **L**, dash with **K**. On a phone, the on-screen buttons appear automatically. Light every lantern, find all 6 wisps — including the one behind the cracked wall in Room 2 — and take the Hollow King's crown back.

---

## Phase 6 — Portal builds: CrazyGames (v0.2.0 — code-ready, not submitted)

Full guide: [`docs/crazygames.md`](crazygames.md).

- **One codebase, two builds.** `npm run build:crazygames` produces
  `dist-crazygames/` (gitignored): the base game with Google Fonts
  stripped (portals reject external resources) and the docs link
  removed. ~100 KB total, far under the 50 MB limit.
- **Guarded SDK** (`src/crazygames.js`): loads the CrazyGames SDK v3
  only on `*.crazygames.com` or with `?portal=crazygames`. Off-portal
  every call is a no-op — the base game can never break from the SDK.
- **Events wired in `src/main.js`:** `loadingFinished` after the first
  frame; `gameplayStart` on run start/resume; `gameplayStop` on pause /
  game over / win; `happytime` on win; throttled midgame ad (1 per
  90 s, fire-and-forget) on game over / win.
- **Submission:** free developer account on `developers.crazygames.com`
  → upload the ZIP → QA → Basic Launch (7–21 days, no revenue) →
  Full Launch (ads on). Optional +50% for 2-month exclusivity.
- **Payout pre-check (do first):** €100 minimum via Tipalti. Grey USD
  does **not** work for Algeria — only a EUR wire to a Grey EUR IBAN
  could work, and whether Tipalti offers it for Payment Country =
  Algeria is unverified. Test it in the Developer Portal before
  counting on the route. PayPal cannot receive in Algeria; Binance
  P2P to DZD is illegal (Law 25-10). See `docs/crazygames.md` §5.
