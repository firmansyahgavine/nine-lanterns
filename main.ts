// Hand-in for Nine Lanterns: copy game/ and screenshots/ to the output
// directory and write dossier.json with the vendored make.fun library.
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
// Clear the shared output folder's contents, never the folder itself.
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}
for (const part of ["game", "screenshots"]) {
  const from = join(root, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ beside main.ts`);
  cpSync(from, join(out, part), { recursive: true });
}
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
console.log(`Nine Lanterns handed in: game, screenshots and dossier in ${out}`);
