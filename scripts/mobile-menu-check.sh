#!/usr/bin/env bash
# Read-only: check the mobile menu and header on both domains in headless Chromium (non-GET requests blocked).
# Usage: scripts/mobile-menu-check.sh [SCREENSHOT_DIR]     LOCAL=1 previews the local custom CSS/JS.
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="${1:-${TMPDIR:-/tmp}/redline-menu}"; mkdir -p "$OUT"
PROFILE="$(mktemp -d)"; PORT=9334
chromium --headless=new --remote-debugging-port=$PORT --user-data-dir="$PROFILE" --no-first-run about:blank >/dev/null 2>&1 &
PID=$!; trap 'kill $PID 2>/dev/null; wait $PID 2>/dev/null || true; sleep 1; rm -rf "$PROFILE" 2>/dev/null || true' EXIT
for _ in $(seq 1 20); do curl -s "http://127.0.0.1:$PORT/json/version" >/dev/null && break; sleep 0.5; done
node "$DIR/mobile-menu-check.mjs" "$PORT" "$OUT" "$DIR/.."
echo "screenshots: $OUT" >&2
