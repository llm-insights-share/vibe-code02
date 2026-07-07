import { existsSync, readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import path from "node:path";
import {
  ROOT, HUB_DIR, ASSETS_DIR, loadHubIndex, loadLock, saveLock,
  resolvePackageAssets, digestFile, readJson
} from "./lib.mjs";

export function hubSearch(keyword) {
  const index = loadHubIndex();
  const results = [];
  for (const [name, pkg] of Object.entries(index.packages)) {
    const hay = `${name} ${pkg.description} ${(pkg.assets ?? []).join(" ")}`.toLowerCase();
    if (!keyword || hay.includes(keyword.toLowerCase())) {
      results.push({ name, version: pkg.version, description: pkg.description, status: pkg.status });
    }
  }
  return results;
}

export function hubPull(packages) {
  const index = loadHubIndex();
  const lock = loadLock();
  const pulled = [];

  for (const spec of packages) {
    const [name, version] = spec.includes("@") && !spec.startsWith("@")
      ? spec.split("@")
      : [spec, null];
    const pkgName = name.startsWith("@") ? name : `@acme/${name}`;
    const pkg = index.packages[pkgName];
    if (!pkg) throw new Error(`Package not found in hub index: ${pkgName}`);

    const ver = version ?? pkg.version;
    const sources = resolvePackageAssets(pkgName);
    for (const src of sources) {
      const hubSrc = path.join(HUB_DIR, "packages", pkgName, src);
      const localDest = path.join(ASSETS_DIR, src.replace(/^assets\//, ""));
      const actualSrc = existsSync(hubSrc) ? hubSrc : path.join(ASSETS_DIR, src.replace(/^assets\//, ""));
      if (!existsSync(actualSrc)) continue;
      if (path.resolve(actualSrc) === path.resolve(localDest)) continue;
      mkdirSync(path.dirname(localDest), { recursive: true });
      cpSync(actualSrc, localDest, { recursive: true });
    }

    lock.packages[pkgName] = {
      version: ver,
      digest: `sha256:${pkgName}-v${ver}`,
      source: pkg.path
    };
    pulled.push(pkgName);
  }

  saveLock(lock);
  return pulled;
}

export function hubPush(srcPath, asPackage) {
  const index = loadHubIndex();
  const pkgName = asPackage.startsWith("@") ? asPackage : `@acme/${asPackage}`;
  const destDir = path.join(HUB_DIR, "packages", pkgName, "assets");
  mkdirSync(destDir, { recursive: true });

  const absSrc = path.isAbsolute(srcPath) ? srcPath : path.join(ROOT, srcPath);
  if (!existsSync(absSrc)) throw new Error(`Source not found: ${absSrc}`);

  cpSync(absSrc, path.join(destDir, path.basename(absSrc)), { recursive: true });

  if (!index.packages[pkgName]) {
    index.packages[pkgName] = {
      version: "0.1.0",
      description: `Pushed from ${srcPath}`,
      scope: "org",
      status: "draft",
      path: `packages/${pkgName}`,
      assets: []
    };
  } else {
    index.packages[pkgName].status = "draft";
  }

  writeFileSync(path.join(HUB_DIR, "index.json"), JSON.stringify(index, null, 2) + "\n");
  return { package: pkgName, status: "draft" };
}

export function hubVerify() {
  const lock = loadLock();
  const errors = [];
  for (const [name, entry] of Object.entries(lock.packages ?? {})) {
    const src = (entry.source ?? "").replace(/^hx-hub\//, "");
    const pkgPath = path.join(HUB_DIR, src, "package.yaml");
    if (!existsSync(pkgPath)) errors.push(`Missing package manifest: ${name}`);
  }
  if (errors.length) throw new Error(errors.join("; "));
  return Object.keys(lock.packages ?? {}).length;
}
