import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, HARNESS_DIR } from "./lib.mjs";
import { hubPush } from "./hub.mjs";

export function assetSubmit(assetId, changeName) {
  const archiveDir = path.join(HARNESS_DIR, "archive");
  const changesDir = path.join(HARNESS_DIR, "changes", changeName);
  const localDir = path.join(HARNESS_DIR, "assets", "local", assetId);

  let sourcePath = null;
  if (existsSync(localDir)) {
    sourcePath = localDir;
  } else if (existsSync(changesDir)) {
    const candidates = [
      path.join(changesDir, `${assetId}.md`),
      path.join(changesDir, "prototype"),
    ];
    sourcePath = candidates.find((p) => existsSync(p));
  } else {
    const archives = existsSync(archiveDir)
      ? readdirSync(archiveDir).filter((d) => d.includes(changeName))
      : [];
    if (archives.length) {
      const archived = path.join(archiveDir, archives[0]);
      const retro = path.join(archived, "retro.md");
      if (existsSync(retro)) sourcePath = retro;
    }
  }

  if (!sourcePath) throw new Error(`No asset source found for ${assetId} in change ${changeName}`);

  const pkgName = `@acme/${assetId}`;
  return hubPush(sourcePath, pkgName);
}
