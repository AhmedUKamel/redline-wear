#!/usr/bin/env bash
# Read-only: render the live store in headless Chromium and report the fonts actually used.
# Usage: scripts/rendered-fonts.sh [URL] [SCREENSHOT.png]
set -euo pipefail
URL="${1:-https://redline-wear.com/}"
SHOT="${2:-${TMPDIR:-/tmp}/redline-mobile.png}"
DIR="$(cd "$(dirname "$0")" && pwd)"
PROFILE="$(mktemp -d)"; PORT=9333
chromium --headless=new --remote-debugging-port=$PORT --user-data-dir="$PROFILE" --no-first-run about:blank >/dev/null 2>&1 &
PID=$!; trap 'kill $PID 2>/dev/null; wait $PID 2>/dev/null || true; sleep 1; rm -rf "$PROFILE" 2>/dev/null || true' EXIT
for _ in $(seq 1 20); do curl -s "http://127.0.0.1:$PORT/json/version" >/dev/null && break; sleep 0.5; done
node "$DIR/rendered-fonts.mjs" "$PORT" "$URL" "$SHOT"
echo "screenshot: $SHOT" >&2
