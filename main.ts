import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
try {
  mkdirSync(output, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(import.meta.dirname, folder), join(output, folder), { recursive: true });
  }
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(error.message);
  if (error.limit) console.error(`Dossier limit: ${error.limit}`);
  process.exitCode = 1;
}
