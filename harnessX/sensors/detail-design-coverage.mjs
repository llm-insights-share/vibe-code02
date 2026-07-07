#!/usr/bin/env node
/** Sensor: detail-design-coverage — 检查每个 capability 是否有模块设计文档 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";

const changeDir = process.argv[2];
const metaPath = path.join(changeDir, "meta.yaml");
const detailDir = path.join(changeDir, "detail-design");

if (!existsSync(metaPath)) {
  console.error("BLOCKER: meta.yaml not found");
  process.exit(1);
}

const meta = readFileSync(metaPath, "utf8");
const domains = [];
const domainMatch = meta.match(/touchedDomains:\s*\n((?:\s+-\s+\w+\n?)+)/);
if (domainMatch) {
  for (const line of domainMatch[1].split("\n")) {
    const m = line.match(/-\s+(\w+)/);
    if (m) domains.push(m[1]);
  }
}

if (domains.length === 0) {
  console.log("OK: no touchedDomains, skipping detail-design-coverage");
  process.exit(0);
}

if (!existsSync(detailDir)) {
  console.error(`BLOCKER: detail-design/ not found; expected docs for: ${domains.join(", ")}`);
  process.exit(1);
}

const docs = readdirSync(detailDir).filter((f) => f.endsWith(".md"));
const missing = domains.filter((d) => !docs.some((f) => f.includes(d)));

if (missing.length > 0) {
  console.error(`BLOCKER: missing detail-design docs for: ${missing.join(", ")}`);
  process.exit(1);
}

console.log(`OK: detail-design-coverage passed (${domains.length} capabilities)`);
