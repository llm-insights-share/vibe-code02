#!/usr/bin/env node
import { hubSearch, hubPull, hubPush, hubVerify } from "./hub.mjs";
import { hxInit } from "./init.mjs";
import { assetSubmit } from "./asset.mjs";
import { traceUpstream } from "./trace-upstream.mjs";
import { adapterSync } from "./adapter-sync.mjs";

const [,, cmd, ...args] = process.argv;

function usage() {
  console.log(`hx local CLI (MVP)
  hx init [dir] --bundle <pkg>[,<pkg>]
  hx hub search <keyword>
  hx hub pull <pkg>[,<pkg>]
  hx hub push <path> --as <package>
  hx hub verify
  hx asset submit <asset-id> --from <change>
  hx trace upstream <change>
  hx adapter sync [--target cursor|trae|qoder|claude|codex|all]`);
}

try {
  switch (cmd) {
    case "init": {
      const bundleIdx = args.indexOf("--bundle");
      const bundles = bundleIdx >= 0 ? args[bundleIdx + 1].split(",") : [];
      const dir = bundleIdx > 0 ? args[0] : (args[0] && !args[0].startsWith("--") ? args[0] : undefined);
      const result = hxInit(dir, bundles);
      console.log(`Initialized ${result.target}; pulled: ${result.pulled.join(", ")}`);
      break;
    }
    case "hub": {
      const sub = args[0];
      if (sub === "search") {
        const results = hubSearch(args[1] ?? "");
        for (const r of results) console.log(`${r.name}@${r.version} [${r.status}] — ${r.description}`);
      } else if (sub === "pull") {
        const pkgs = args[1].split(",");
        const pulled = hubPull(pkgs);
        console.log(`Pulled: ${pulled.join(", ")}`);
      } else if (sub === "push") {
        const asIdx = args.indexOf("--as");
        const result = hubPush(args[1], args[asIdx + 1]);
        console.log(`Pushed ${result.package} as ${result.status}`);
      } else if (sub === "verify") {
        const count = hubVerify();
        console.log(`OK: ${count} packages verified in harness.lock`);
      } else usage();
      break;
    }
    case "asset": {
      if (args[0] === "submit") {
        const fromIdx = args.indexOf("--from");
        const result = assetSubmit(args[1], args[fromIdx + 1]);
        console.log(`Submitted ${result.package} as ${result.status}`);
      } else usage();
      break;
    }
    case "trace": {
      if (args[0] === "upstream") {
        const result = traceUpstream(args[1]);
        for (const step of result.chain) console.log(`  [${step.status}] ${step.phase}: ${step.file}`);
        if (result.warnings.length) result.warnings.forEach((w) => console.log(`  WARN: ${w}`));
        if (!result.passed) { result.errors.forEach((e) => console.error(`  ERROR: ${e}`)); process.exit(1); }
        console.log(`OK: upstream trace passed for ${result.change} (profile: ${result.profile})`);
      } else usage();
      break;
    }
    case "adapter": {
      if (args[0] === "sync") {
        const tIdx = args.indexOf("--target");
        const target = tIdx >= 0 ? args[tIdx + 1] : "all";
        const synced = adapterSync(target);
        console.log(`Synced ${synced.length} file(s) to ${target}`);
        for (const f of synced) console.log(`  ${f}`);
      } else usage();
      break;
    }
    default: usage(); process.exit(cmd ? 1 : 0);
  }
} catch (err) {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
}
