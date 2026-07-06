#!/usr/bin/env node
/** HarnessX Cursor hook — guard approved fixtures on agent file edits. */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const WRITE_TOOLS = new Set(["Write", "StrReplace", "Apply_patch", "apply_patch", "search_replace", "edit_file", "MultiEdit"]);

function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return {};
  }
}

function relativePath(filePath, roots) {
  if (!filePath) return "";
  const norm = filePath.replace(/\\/g, "/");
  for (const root of roots ?? []) {
    const r = root.replace(/\\/g, "/");
    if (norm.startsWith(r + "/")) return norm.slice(r.length + 1);
  }
  return norm;
}

function isProtected(rel) {
  if (!rel) return false;
  if (rel.startsWith("tests/fixtures/")) return true;
  return /^harnessX\/changes\/[^/]+\/meta\.yaml$/.test(rel);
}

function isAgentWriteTool(toolName) {
  return WRITE_TOOLS.has(toolName);
}

function patchText(toolInput) {
  const ti = toolInput ?? {};
  return String(ti.command ?? ti.input ?? ti.diff ?? ti.patch ?? "");
}

function extractTargetRel(input, roots) {
  if (input.file_path) return relativePath(input.file_path, roots);
  const ti = input.tool_input ?? {};
  const direct = ti.file_path ?? ti.path ?? ti.target_file ?? "";
  if (direct) return relativePath(direct, roots);
  const patch = patchText(ti);
  const m = patch.match(/^\*\*\* (?:Update|Add) File: (.+)$/m);
  if (m) return relativePath(m[1].trim(), roots);
  return "";
}

function patchTouchesProtected(toolInput) {
  const patch = patchText(toolInput);
  if (!patch) return false;
  if (/tests\/fixtures\//.test(patch)) return true;
  return /harnessX\/changes\/[^/]+\/meta\.yaml/.test(patch);
}

function out(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

function runFixtureVerify(cwd) {
  const localHx = path.join(cwd, "node_modules", ".bin", "hx");
  const cmd = existsSync(localHx) ? localHx : "hx";
  return spawnSync(cmd, ["fixture", "verify"], { encoding: "utf8", cwd });
}

const input = readInput();
const event = input.hook_event_name ?? "";
const toolName = input.tool_name ?? "";
const roots = input.workspace_roots ?? [];
const cwd = roots[0] ?? process.cwd();
const rel = extractTargetRel(input, roots);
const agentWrite = isAgentWriteTool(toolName);
const protectedTarget = isProtected(rel) || (agentWrite && patchTouchesProtected(input.tool_input));

function denyProtectedEdit(target) {
  const msg = `[HarnessX fixture guard] Agents must not edit protected file: ${target}\nRestore the file, or have a human re-approve: hx fixture approve ${target} --by <name>`;
  out({ permission: "deny", agent_message: msg, user_message: `HarnessX blocked edit to ${target}` });
}

if (event === "preToolUse" && agentWrite && protectedTarget) {
  denyProtectedEdit(rel || "protected fixture/meta.yaml path");
  process.exit(0);
}

if (!protectedTarget) {
  out(event === "preToolUse" ? { permission: "allow" } : {});
  process.exit(0);
}

const hx = runFixtureVerify(cwd);
if (hx.error) {
  const err = `hx fixture verify failed to run (${hx.error.code}): ensure hx is on PATH or installed in node_modules`;
  if (event === "postToolUse" && agentWrite) out({ additional_context: `[HarnessX fixture guard] ${err}` });
  else if (event === "preToolUse") out({ permission: "allow" });
  else console.error(err);
  process.exit(0);
}
if (hx.status === 0) {
  out(event === "preToolUse" ? { permission: "allow" } : {});
  process.exit(0);
}

const detail = (hx.stderr || hx.stdout || "fixture verify failed").trim();
const target = rel || "protected fixture";
const ctx = `[HarnessX fixture guard] ${detail}\nRestore the fixture, or have a human re-approve: hx fixture approve ${target} --by <name>`;

if (event === "postToolUse" && agentWrite) {
  out({ additional_context: ctx });
} else if (event === "preToolUse") {
  out({ permission: "allow" });
} else {
  console.error(ctx);
  out({});
}
process.exit(0);
