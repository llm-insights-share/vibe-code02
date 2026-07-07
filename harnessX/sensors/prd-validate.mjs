#!/usr/bin/env node
/** Sensor: prd-validate — 检查 PRD 功能条目格式与可映射性 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const changeDir = process.argv[2];
if (!changeDir) {
  console.error("Usage: prd-validate.mjs <change-dir>");
  process.exit(1);
}

const prdPath = path.join(changeDir, "prd.md");
if (!existsSync(prdPath)) {
  console.error("BLOCKER: prd.md not found");
  process.exit(1);
}

const content = readFileSync(prdPath, "utf8");
const errors = [];

if (!content.includes("## Features")) errors.push("Missing ## Features section");
if (!content.includes("## Pages")) errors.push("Missing ## Pages section");

const featureRows = content.match(/^\| F-\d+/gm) ?? [];
if (featureRows.length === 0) errors.push("No features with F-xxx IDs found");

const pageRows = content.match(/^\| P-\d+/gm) ?? [];
if (pageRows.length === 0) errors.push("No pages with P-xxx IDs found");

const vague = /尽快|友好|适当|as needed|quickly|user-friendly/i;
if (vague.test(content)) errors.push("PRD contains vague terms (尽快/友好/适当/quickly/user-friendly)");

if (errors.length > 0) {
  for (const e of errors) console.error(`BLOCKER: ${e}`);
  process.exit(1);
}

console.log(`OK: prd-validate passed (${featureRows.length} features, ${pageRows.length} pages)`);
