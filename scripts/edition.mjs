// Loads an edition profile: editions/<id>/edition.json plus its editorial brief (brief.md).
// Every script takes --edition <id> (default: breakfast).

import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function editionId(argv = process.argv) {
  const i = argv.indexOf("--edition");
  const id = i > -1 ? argv[i + 1] : "breakfast";
  if (!/^[a-z0-9-]+$/.test(id ?? "")) throw new Error(`Bad edition name: ${id}`);
  return id;
}

export async function loadEdition(id = editionId()) {
  const dir = join(root, "editions", id);
  const profile = JSON.parse(await readFile(join(dir, "edition.json"), "utf8"));
  const brief = (await readFile(join(dir, "brief.md"), "utf8"))
    .replaceAll("{{stories}}", String(profile.stories))
    .replaceAll("{{skipped}}", String(profile.skipped))
    .trim();
  return {
    id,
    ...profile,
    brief,
    outDir: join(root, "out", id),           // working files for this edition (not published)
    outputPath: join(root, profile.output)    // the published data file
  };
}
