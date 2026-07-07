#!/usr/bin/env node
/** Sensor: uat-signoff — 检查 UAT 人工批准记录 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const changeDir = process.argv[2];
const metaPath = path.join(changeDir, "meta.yaml");
const uatPath = path.join(changeDir, "uat-report.md");

if (!existsSync(uatPath)) {
  console.error("BLOCKER: uat-report.md not found");
  process.exit(1);
}

if (!existsSync(metaPath)) {
  console.error("BLOCKER: meta.yaml not found");
  process.exit(1);
}

const meta = readFileSync(metaPath, "utf8");
const hasUatApproval = /gate:\s*uat/.test(meta);

if (!hasUatApproval) {
  console.error("BLOCKER: meta.yaml missing uat gate approval; run: hx gate approve --gate uat --by <name>");
  process.exit(1);
}

const uat = readFileSync(uatPath, "utf8");
if (/FAIL/i.test(uat) && !/Overall:\s*PASS/i.test(uat)) {
  console.error("BLOCKER: uat-report.md contains FAIL results without overall PASS");
  process.exit(1);
}

console.log("OK: uat-signoff passed");
