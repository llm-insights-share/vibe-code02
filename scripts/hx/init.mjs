import { existsSync, mkdirSync, cpSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, HARNESS_DIR, copyDir } from "./lib.mjs";
import { hubPull } from "./hub.mjs";

export function hxInit(projectDir, bundles) {
  const target = path.resolve(projectDir ?? ROOT);
  const harnessDir = path.join(target, "harnessX");

  if (!existsSync(harnessDir)) {
    mkdirSync(harnessDir, { recursive: true });
    for (const f of ["constitution.md", "config.yaml", "harness.yaml"]) {
      cpSync(path.join(HARNESS_DIR, f), path.join(harnessDir, f));
    }
    mkdirSync(path.join(harnessDir, "specs"), { recursive: true });
    mkdirSync(path.join(harnessDir, "changes"), { recursive: true });
    mkdirSync(path.join(harnessDir, "assets"), { recursive: true });
    mkdirSync(path.join(harnessDir, "assets", "local"), { recursive: true });
  }

  const defaultBundles = bundles.length ? bundles : ["@acme/core"];
  const pulled = hubPull(defaultBundles);

  writeFileSync(
    path.join(harnessDir, "config.yaml"),
    `profile: standard\nlocale: zh-CN\nhub:\n  registry: https://hub.internal.acme.com\n  scope: org\n  localPath: hx-hub\n  defaultBundles:\n${defaultBundles.map((b) => `    - "${b}"`).join("\n")}\n`
  );

  return { target, pulled };
}
