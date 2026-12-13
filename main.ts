// Verdigris — hand-in program (Node 22, standard library only).
//
// The game lives in game/ beside this file: plain static files a desktop
// browser plays offline, no library and no network request. This program
// copies game/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library, under the
// scorer's own caps, so a local run refuses exactly what the gate would.
//
// Play it locally: serve game/ with any static server, e.g.
//   python3 -m http.server --directory game
// Hand it in dry:  MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// Find the repository from this file's own location: the grader starts
// the program with a working directory that is not the repository.
const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps. Only text_max_bytes shapes the dossier bytes; the
// rest make this local run fail on anything the gate would refuse:
// more than 4 screenshots or one over 256 KiB, more than 993 entries
// under game/, game/ over 48 MiB, or a game/ path over 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`Verdigris handed in: game/ + screenshots/ + dossier.json -> ${outputDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
