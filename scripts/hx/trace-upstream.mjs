import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { HARNESS_DIR } from "./lib.mjs";

const UPSTREAM_CHAIN = [
  { phase: "discover", file: "discover.md", required: true },
  { phase: "prd", file: "prd.md", required: true },
  { phase: "propose", file: "proposal.md", required: true },
  { phase: "design", file: "design.md", required: true },
  { phase: "detail-design", file: "detail-design", required: false, isDir: true },
  { phase: "spec", file: "specs", required: true, isDir: true },
  { phase: "plan", file: "tasks.md", required: true },
  { phase: "uat", file: "uat-report.md", required: true },
];

export function traceUpstream(changeName) {
  const changeDir = path.join(HARNESS_DIR, "changes", changeName);
  if (!existsSync(changeDir)) {
    throw new Error(`Change not found: ${changeName}`);
  }

  const metaPath = path.join(changeDir, "meta.yaml");
  const profile = existsSync(metaPath)
    ? (readFileSync(metaPath, "utf8").match(/profile:\s*(\w+)/)?.[1] ?? "standard")
    : "standard";

  const errors = [];
  const warnings = [];
  const chain = [];

  for (const step of UPSTREAM_CHAIN) {
    const fullPath = path.join(changeDir, step.file);
    const exists = existsSync(fullPath);

    if (profile !== "full" && ["discover", "prd", "uat"].includes(step.phase)) {
      chain.push({ ...step, status: "skipped", reason: `not required for profile ${profile}` });
      continue;
    }

    if (!exists && step.required) {
      errors.push(`Missing ${step.file} (phase: ${step.phase})`);
      chain.push({ ...step, status: "missing" });
    } else if (!exists) {
      warnings.push(`Optional ${step.file} not found`);
      chain.push({ ...step, status: "optional-missing" });
    } else {
      chain.push({ ...step, status: "ok" });
    }
  }

  // Cross-reference: prd features should appear in proposal
  const prdPath = path.join(changeDir, "prd.md");
  const proposalPath = path.join(changeDir, "proposal.md");
  if (existsSync(prdPath) && existsSync(proposalPath)) {
    const prd = readFileSync(prdPath, "utf8");
    const proposal = readFileSync(proposalPath, "utf8");
    const features = prd.match(/F-\d+/g) ?? [];
    if (features.length > 0 && !proposal.includes("What Changes")) {
      warnings.push("proposal.md missing What Changes section to map from PRD features");
    }
  }

  return { change: changeName, profile, chain, errors, warnings, passed: errors.length === 0 };
}
