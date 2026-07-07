# hx local CLI (MVP)

Implements hub/init/trace/adapter commands until upstream `hx` CLI integrates them.

## Commands

| Command | Description |
|---------|-------------|
| `npm run hx -- init [dir] --bundle @acme/core` | Initialize project and pull hub bundles |
| `npm run hx -- hub search <keyword>` | Search org assets |
| `npm run hx -- hub pull <pkg>[,<pkg>]` | Pull packages, update harness.lock |
| `npm run hx -- hub push <path> --as <package>` | Push draft asset to hub |
| `npm run hx -- hub verify` | Verify harness.lock integrity |
| `npm run hx -- asset submit <id> --from <change>` | Submit asset from change to hub |
| `npm run hx -- trace upstream <change>` | Check discover→prd→spec→uat chain |
| `npm run hx:adapter` | Sync assets to IDE targets (adapter v2) |
