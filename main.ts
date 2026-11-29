// main.ts — Lantern Brawl v3 entry program (Node 22, standard library only).
// It hands the game in: copies this repository's game/ and screenshots/ to
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library. The game itself is
// plain static files under game/ — no build step, no network request.
//
// Run it locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in.');
  process.exit(1);
}

// Start from a clean output tree so a stale file can never leak into the entry.
mkdirSync(out, { recursive: true });
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
rmSync(join(out, 'dossier.json'), { force: true });

cpSync(gameDir, join(out, 'game'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The gate needs 3 or 4 screenshots; fail loudly here instead of in the dossier.
const shotNames = existsSync(join(out, 'screenshots'))
  ? readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  console.error(`main.ts: screenshots/ holds ${shotNames.length} images, need 3 or 4.`);
  process.exit(1);
}
for (const name of shotNames) {
  const bytes = statSync(join(out, 'screenshots', name)).size;
  if (bytes > 262144) {
    console.error(`main.ts: screenshots/${name} is ${bytes} bytes (max 262144).`);
    process.exit(1);
  }
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // Read it back: a dossier that does not parse is no dossier at all.
  JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
  const gameFiles = countFiles(join(out, 'game'));
  console.log(`main.ts: handed in game/ (${gameFiles} files) + screenshots/ (${shotNames.length} images)`);
  console.log(`main.ts: dossier.json is ${Buffer.byteLength(dossier)} bytes, parses OK.`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}

/** Count plain files under a directory, recursively. */
function countFiles(dir: string): number {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    n += e.isDirectory() ? countFiles(join(dir, e.name)) : 1;
  }
  return n;
}
