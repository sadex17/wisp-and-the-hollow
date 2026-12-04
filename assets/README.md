# assets/ — HD Art Upgrade Plan

> **Status: planned, not started.** The game currently ships with **zero asset files** — every sprite is drawn procedurally in `src/art.js`. This folder is the home for the high-quality, hand-drawn replacement art, in exactly the same style as the procedural version. Nothing here is loaded by the game yet.

## Goal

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

1. Drop the sheets into this folder and add an `assets/loader.js` (or extend `src/art.js`) that loads them with `Image()` and falls back to the current procedural drawing if a sheet fails to load.
2. Replace one character at a time — Milo first, then enemies, then tiles — and playtest after each swap. Never swap everything in one commit.
3. Keep `src/art.js`'s procedural functions as the fallback: a missing file must never break the game.

## What NOT to put here

- No AI-generated art that mimics the original character sheet without the artist's permission.
- No personal information, no watermarks, no third-party art without a compatible licence. Every sheet added here must note its source / author in the commit message.
