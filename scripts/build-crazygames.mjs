// Wisp & the Hollow — scripts/build-crazygames.mjs
// Builds the CrazyGames portal package into dist-crazygames/ (gitignored).
// The portal build is the base game plus two deliberate differences:
//   1. No external fonts: the Google Fonts <link> lines are stripped from
//      index.html (the game falls back to system fonts — Gaegu -> cursive,
//      Nunito -> system-ui). Portals reject external resources in the
//      game build; the SDK script itself is loaded at runtime by
//      src/crazygames.js, only on the portal, and is the one exception.
//   2. No docs links: the GDD link is removed (docs/ is not in the ZIP).
//   3. No custom Fullscreen button: CrazyGames provides fullscreen itself
//      and prohibits custom in-game fullscreen buttons, so the btnFull
//      line is stripped from index.html in the portal build only.
//      ui.js guards a missing btnFull, so the base game is unaffected.
// Nothing else changes — same code, same art, same levels. Run:
//   npm run build:crazygames
// Then zip dist-crazygames/ and upload that ZIP on developers.crazygames.com.
// See docs/crazygames.md for the submission + QA checklist.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist-crazygames');
const MAX_BYTES = 50 * 1024 * 1024; // CrazyGames: initial download <= 50 MB
const TARGET_BYTES = 8 * 1024 * 1024; // Poki-style bar we hold ourselves to

function walk(dir, base = '') {
  let out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? base + '/' + e.name : e.name;
    const full = join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(full, rel));
    else out.push(rel);
  }
  return out;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'src'), { recursive: true });

// 1. index.html — strip external fonts + docs link + Fullscreen button.
let html = readFileSync(join(ROOT, 'index.html'), 'utf8');
html = html
  .split('\n')
  .filter((line) => !line.includes('fonts.googleapis.com') && !line.includes('fonts.gstatic.com'))
  .filter((line) => !line.includes('docs/GDD.md'))
  .filter((line) => !line.includes('id="btnFull"'))
  .join('\n');
writeFileSync(join(OUT, 'index.html'), html);

// 2. Game code + licence, verbatim.
cpSync(join(ROOT, 'src'), join(OUT, 'src'), { recursive: true });
cpSync(join(ROOT, 'LICENSE'), join(OUT, 'LICENSE'));

// 3. Self-checks.
const files = walk(OUT);
let total = 0;
for (const f of files) total += statSync(join(OUT, f)).size;
const allText = files.map((f) => readFileSync(join(OUT, f), 'utf8')).join('\n');
const externalRefs = [...new Set(allText.match(/https?:\/\/[^\s"'<>]+/g) || [])]
  .filter((u) => !u.startsWith('https://sdk.crazygames.com/'));
const otherPortals = ['poki.com', 'gamedistribution', 'itch.io', 'kongregate', 'newgrounds']
  .filter((p) => allText.toLowerCase().includes(p));

console.log('CrazyGames build -> dist-crazygames/');
for (const f of files) console.log('  ' + f + '  (' + (statSync(join(OUT, f)).size / 1024).toFixed(1) + ' KB)');
console.log('Total: ' + (total / 1024).toFixed(1) + ' KB  (limit ' + (MAX_BYTES / 1024 / 1024) + ' MB, target < ' + (TARGET_BYTES / 1024 / 1024) + ' MB)');
if (total > MAX_BYTES) { console.error('FAIL: build exceeds the 50 MB CrazyGames limit.'); process.exit(1); }
if (total > TARGET_BYTES) console.warn('WARN: build is over the 8 MB self-imposed target.');
if (externalRefs.length) { console.error('FAIL: external URLs in portal build (only the CrazyGames SDK may load externally):', externalRefs); process.exit(1); }
if (otherPortals.length) { console.error('FAIL: other-portal references in build:', otherPortals); process.exit(1); }
console.log('Checks passed: no external resources, no other-portal branding, size OK.');
console.log('Test locally: npx serve dist-crazygames  -> open http://localhost:3000/?portal=crazygames');
console.log('Then zip dist-crazygames/ and upload it on developers.crazygames.com.');
