// PAPER TIDE: 27 Islands, One Paper Boat — a bright paper-cut roguelike deckbuilder.
// Nami sails a paper boat across sinking origami islands; cards are folds, enemies are paper beasts.
// This entrypoint only stages the static game and its screenshots into the output mount and
// asks the vendored make.fun helper to describe them as dossier.json. No network, no installs.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// /output is a mount point: create it if needed, clear only its contents, never remove it.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });

for (const part of ['game', 'screenshots']) {
  const src = join(here, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/ next to main.ts`);
  cpSync(src, join(out, part), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('PAPER TIDE staged to', out);
