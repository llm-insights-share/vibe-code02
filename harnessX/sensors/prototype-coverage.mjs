#!/usr/bin/env node
/** Sensor: prototype-coverage — 检查原型是否覆盖 PRD 页面（warn） */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const changeDir = process.argv[2];
const prdPath = path.join(changeDir, "prd.md");
const pagesJson = path.join(changeDir, "prototype", "pages.json");

if (!existsSync(prdPath)) {
  console.log("WARN: prd.md not found, skipping prototype-coverage");
  process.exit(0);
}

const prd = readFileSync(prdPath, "utf8");
const prdPages = (prd.match(/^\| (P-\d+)\s+\|/gm) ?? []).map((r) => r.match(/P-\d+/)?.[0]).filter(Boolean);

if (!existsSync(pagesJson)) {
  console.log(`WARN: prototype/pages.json not found; ${prdPages.length} PRD pages uncovered`);
  process.exit(0);
}

const pages = JSON.parse(readFileSync(pagesJson, "utf8"));
const protoIds = new Set((pages.pages ?? pages).map((p) => p.id ?? p.pageId));
const missing = prdPages.filter((p) => !protoIds.has(p) && !Array.from(protoIds).some((id) => p.includes(id)));

if (missing.length > 0) {
  console.log(`WARN: ${missing.length} PRD page(s) missing from prototype: ${missing.join(", ")}`);
} else {
  console.log(`OK: prototype-coverage passed (${prdPages.length} pages)`);
}
