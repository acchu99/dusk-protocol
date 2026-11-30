#!/usr/bin/env bash
# Render wallpaper scenes with headless Chrome/Chromium.
#   ./render.sh 07-wolf-moon                 -> ../07-wolf-moon.jpg at 3840x2160
#   ./render.sh 07-wolf-moon 1920 1080 out.png   -> custom size / output (png or jpg)
#   ./render.sh all                          -> every scene in scenes/
set -euo pipefail
cd "$(dirname "$0")"
SRC="$(pwd)"

CHROME="${CHROME:-}"
if [ -z "$CHROME" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" chromium google-chrome-stable google-chrome chromium-browser; do
    if [ -x "$c" ] || command -v "$c" >/dev/null 2>&1; then CHROME="$c"; break; fi
  done
fi
[ -n "$CHROME" ] || { echo "No Chrome/Chromium found. Set CHROME=/path/to/binary"; exit 1; }

render_one() {
  local id="$1" w="${2:-3840}" h="${3:-2160}" out="${4:-$SRC/../$1.jpg}"
  local tmp; tmp="$(mktemp -d)"
  local png="$tmp/out.png"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --user-data-dir="$tmp/profile" --window-size="$w,$h" --virtual-time-budget=20000 \
    --allow-file-access-from-files --screenshot="$png" \
    "file://$SRC/render.html?scene=$id&w=$w&h=$h" >/dev/null 2>&1 || true
  [ -f "$png" ] || { echo "render failed: $id"; rm -rf "$tmp"; return 1; }
  case "$out" in
    *.png) cp "$png" "$out" ;;
    *) if command -v sips >/dev/null 2>&1; then sips -s format jpeg -s formatOptions 92 "$png" --out "$out" >/dev/null
       elif command -v magick >/dev/null 2>&1; then magick "$png" -quality 92 "$out"
       else cp "$png" "${out%.*}.png"; fi ;;
  esac
  rm -rf "$tmp"; echo "rendered $id -> $out (${w}x${h})"
}

if [ "${1:-all}" = "all" ]; then
  for f in scenes/*.js; do render_one "$(basename "$f" .js)" "${2:-3840}" "${3:-2160}"; done
else
  render_one "$@"
fi
