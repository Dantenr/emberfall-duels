// Emberfall Duels — make.fun "best card game" entry hand-in program (Node 22, stdlib only).
//
// The game itself is the static site under game/ (index.html + style.css + src/*.js ES
// modules, no build step, no network). This program hands it in: it copies game/ and
// screenshots/ from beside this file into the output directory and writes dossier.json
// there with the vendored make.fun library, exactly as the competition kit describes.
// In the grader the output directory is /output; locally MAKEFUN_OUTPUT_DIR stands in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Both grader runs must write the same bytes, so nothing here reads the clock, the
// network or any randomness: the output is a pure function of game/ and screenshots/.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty: dossier text at most 160 KiB, at most 4 screenshots
// of at most 256 KiB each, game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    // The grader keeps a run's output from the entrant, so a local run is where a
    // refusal (an oversized screenshot, too many files) is read before submitting.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
