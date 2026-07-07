#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

API_PORT="${API_PORT:-30000}"
ADMIN_WEB_PORT="${ADMIN_WEB_PORT:-15173}"
PORTAL_WEB_PORT="${PORTAL_WEB_PORT:-15174}"
API_PROXY_TARGET="${API_PROXY_TARGET:-http://localhost:${API_PORT}}"

PIDS=()

log() {
  printf '[startup-all] %s\n' "$*"
}

cleanup() {
  log "Stopping services..."
  for pid in "${PIDS[@]}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
  log "All services stopped."
}

trap cleanup SIGINT SIGTERM

if ! command -v node >/dev/null 2>&1; then
  log "Node.js is required. Install Node 22+ and retry."
  exit 1
fi

if [[ ! -d node_modules ]]; then
  log "node_modules not found — running npm install..."
  npm install
fi

start_service() {
  local name="$1"
  shift

  log "Starting ${name}..."
  (
    export API_PROXY_TARGET
    exec "$@"
  ) 2>&1 | sed -u "s/^/[${name}] /" &

  PIDS+=("$!")
}

start_service "api" env PORT="${API_PORT}" npm run dev -w @vibe/api
start_service "admin-web" npm run dev -w @vibe/admin-web -- --port "${ADMIN_WEB_PORT}" --strictPort
start_service "portal-web" npm run dev -w @vibe/portal-web -- --port "${PORTAL_WEB_PORT}" --strictPort

log ""
log "All services starting:"
log "  API         http://localhost:${API_PORT}"
log "  Admin Web   http://localhost:${ADMIN_WEB_PORT}/admin/points/earn-rules"
log "  Portal Web  http://localhost:${PORTAL_WEB_PORT}/member/points"
log ""
log "Press Ctrl+C to stop."

wait
