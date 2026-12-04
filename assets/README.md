# assets/ — HD Art

> **Status: HD procedural sprites shipped (v0.2.0).** The game still
> ships with **zero asset files** — but the procedural art in
> `src/art.js` is now true HD: the canvas backing store is 1920×1080
> (2× the logical 960×540 viewport, see `src/core.js` `HD = 2`), every
> sprite is drawn with supersampled ink lines, two-tone shading, rim
> light and ground shadows, Milo has distinct animation poses (idle
> bob, 4-frame run cycle, jump tuck, fall, attack swing, hurt flash,
> natural eye-blink), and the background is 3 parallax layers plus a
> foreground grass strip. This folder remains the home for the
> hand-drawn PNG sprite-sheet replacement described below — same style,
> higher quality, drawn by hand instead of by code.

## What the HD procedural system already does

- **2× supersampling:** `core.js` sets the canvas to 1920×1080 and
  `art.js` `render()` scales the context 2× every frame. All game code
  still draws in logical 960×540 coordinates — the HD is free.
- **Milo poses** (`miloPose()` in `src/art.js`): pose is derived from
  physics state, never from timers alone — idle / run (4 frames) /
  jump / fall / attack / hurt. Details: hair highlight strands,
  double-jump wisp-green rim light, shoe laces, tee shading, skull-mask
  cheek shadow, eye shine, blink every ~3 s.
- **Pip:** glow halo, squash-and-stretch cycle, wisp tail, top highlight.
- **Enemies & boss:** ground shadows, crawler leg animation, spitter
  cheek puff, brute shield shine + HP pips, boss crown glow and
  phase-2 pink eyes.
- **World:** 3-layer parallax (far hills + tree line 0.12×, mid twisted
  trees + hanging moss 0.3×, near bushes 0.55×), moon glow, god-ray
  shafts, glowing fireflies, moss/grass/pebble ground detail,
  foreground grass strip (1.15×) framing the bottom of the screen.
- **Particles:** shaped, not dots — wisp sparks are 4-point stars,
  ink bursts are tumbling leaf diamonds, the rest are soft motes.

## Goal for the PNG sheets (next step, when hand-drawn art is ready)

Keep the exact look the game already has — hand-drawn horror-cute, flat colours, soft dark ink outlines — but redraw it at high resolution so it holds up on large screens and on portals (CrazyGames, Poki). **Same style, higher quality.** No palette change, no character redesign.

## Style lock (do not drift)

- **Palette (from `docs/GDD.md` §2):** sage `#A9BCA3` · deep teal-grey `#6E8B7A` · cream `#F2E8C9` · charcoal `#23232B` · black `#17171C` · wisp green `#8FE388` / `#5FBF5A` · pink `#E58AA0` · amber `#E8B34B`.
- **Line:** soft dark ink outline on everything, 2–3px at base resolution. Nothing glossy, nothing photoreal.
- **Value separation:** foreground = darkest or brightest thing on screen; background stays in the sage middle.

## Planned sprite sheets (all PNG, transparent background)

| Sheet | Frames / contents | Base size | Notes |
|---|---|---|---|
| `milo.png` | Idle (4), Run (6), Jump (2), Fall (2), Attack (4), Hurt (2), Death (4) | 64×64 per frame, drawn at 2× (128×128) | Spiky black hair, cream crescent tee, backpack + skull mask, pink-sole sneakers. Facing right; flip in code. |
| `pip.png` | Idle bob (4), shoot (2), hide (2) | 32×32 per frame, 2× | Green wisp blob, squash-and-stretch in every frame. |
| `crawler.png` | Walk (4), windup (2), charge (2) | 48×32 per frame, 2× | Low black blob, too many legs, white eyes. |
| `spitter.png` | Idle (3), puff-up (2), spit (2) | 48×56 per frame, 2× | Rooted plant-thing, green, cheeks puff before firing. |
| `brute.png` | Walk (4), block (2), hurt (2) | 64×80 per frame, 2× | Husk + bark shield on the front — the shield must read instantly. |
| `king.png` | Idle (4), telegraph (2), slam (3), summon (2), spin (4), hurt (2) | 160×160 per frame, 2× | Giant skull, shadow cloak, amber crown of stolen light. |
| `tiles.png` | Mossy ground, branch platform, thorn, crate, lantern (lit/unlit), door arch, cracked wall | 32×32 tiles, 2× | Tiles must tile seamlessly horizontally. |
| `wisp.png` | Lost Wisp idle (4) + pickup sparkle (4) | 32×32 per frame, 2× | Bright green, glow baked in as a soft halo, not a hard outline. |
| `fx.png` | Leaf burst, dust ring, dash ghost, hit star | 32×32 per frame, 2× | Replaces the particle circles in `art.js`. |

## Resolution plan

- Draw at **2×** (e.g. Milo 128×128) for the web build; keep **4×** masters (256×256) in `assets/masters/` for print / Steam / future ports. Never upscale the 1× procedural look — redraw.
- Keep the game's logical sizes unchanged (Milo's hitbox stays 28×46). Art is bigger than the hitbox; the draw code already centres on the hitbox, so swapping art in is a draw-only change.
- File size budget: keep the whole game under **8 MB** initial download (Poki's bar) — sprite sheets are the only weight that matters, so export PNG-8 where the palette allows.

## How the swap will work (when the art is ready)

1. Drop the sheets into this folder and add an `assets/loader.js` (or extend `src/art.js`) that loads them with `Image()` and falls back to the current HD procedural drawing if a sheet fails to load. The procedural art is the fallback, not a placeholder to delete.
2. Replace one character at a time — Milo first, then enemies, then tiles — and playtest after each swap. Never swap everything in one commit.
3. The HD procedural poses are the spec for the sheets: same frames, same timing (run cycle 10 fps, blink ~3 s), same hitboxes. A sheet that changes the silhouette changes the game feel — keep the silhouette.

## What NOT to put here

- No AI-generated art that mimics the original character sheet without the artist's permission.
- No personal information, no watermarks, no third-party art without a compatible licence. Every sheet added here must note its source / author in the commit message.
