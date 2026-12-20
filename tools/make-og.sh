#!/usr/bin/env bash
# Render the WhatsApp preview image from its HTML template.
# Usage: start the local server first (python3 tools/serve.py), then: tools/make-og.sh 2
# Reads og/og-v<N>.html, writes og/og-v<N>.jpg (1200x630 JPEG). Never overwrite an older version: bump N.
set -euo pipefail
n="${1:?version number, e.g. 2}"
cd "$(dirname "$0")/.."
src="og/og-v$n.html"; out="og/og-v$n.jpg"; tmp="$(mktemp -d)"
[ -f "$src" ] || { echo "missing $src"; exit 1; }
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=4000 --screenshot="$tmp/og.png" \
  "http://localhost:8000/$src" >/dev/null 2>&1
sips -s format jpeg -s formatOptions 82 "$tmp/og.png" --out "$out" >/dev/null
rm -rf "$tmp"
size=$(wc -c < "$out" | tr -d ' ')
echo "wrote $out ($size bytes, $(sips -g pixelWidth -g pixelHeight "$out" | awk '/pixel/{printf "%s ", $2}'))"
[ "$size" -lt 300000 ] || { echo "FAIL over 300 KB"; exit 1; }
