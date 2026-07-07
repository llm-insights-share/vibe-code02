import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, "../..");
export const HARNESS_DIR = path.join(ROOT, "harnessX");
export const HUB_DIR = path.join(ROOT, "hx-hub");
export const ASSETS_DIR = path.join(HARNESS_DIR, "assets");
export const LOCK_PATH = path.join(HARNESS_DIR, "harness.lock");

export function readJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

export function writeJson(p, obj) {
  writeFileSync(p, JSON.stringify(obj, null, 2) + "\n");
}

export function sha256(content) {
  return "sha256:" + createHash("sha256").update(content).digest("hex");
}

export function digestFile(p) {
  return sha256(readFileSync(p));
}

export function loadHubIndex() {
  return readJson(path.join(HUB_DIR, "index.json"));
}

export function loadLock() {
  if (!existsSync(LOCK_PATH)) return { version: "1.0.0", packages: {} };
  return readJson(LOCK_PATH);
}

export function saveLock(lock) {
  lock.lockedAt = new Date().toISOString();
  writeJson(LOCK_PATH, lock);
}

export function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else cpSync(s, d);
  }
}

export function resolvePackageAssets(pkgName) {
  const pkgPath = path.join(HUB_DIR, "packages", pkgName, "package.yaml");
  if (!existsSync(pkgPath)) throw new Error(`Package not found: ${pkgName}`);
  const content = readFileSync(pkgPath, "utf8");
  const assets = [];
  for (const line of content.split("\n")) {
    const m = line.match(/source:\s*(.+)/);
    if (m) assets.push(m[1].trim());
  }
  return assets;
}
