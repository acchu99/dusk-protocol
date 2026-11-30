#!/usr/bin/env bash
# Render the real configs in a throwaway Linux desktop (headless sway + Waybar + Eww)
# and save a screenshot. Needs Docker. Nothing here is installed on the laptop.
#
#   ./run.sh <name> [state] [wallpaper-id] [seconds] [pinned-tab]
#   ./run.sh game game 07-wolf-moon          -> out/game.png
#   state: idle | game | red      pinned-tab: 0 Deals, 1 Top sellers, 2 New
set -euo pipefail
T="$(cd "$(dirname "$0")" && pwd)"; P="$(cd "$T/../.." && pwd)"
docker image inspect dusk-rig >/dev/null 2>&1 || docker build -t dusk-rig "$T"
mkdir -p "$T/out"
docker run --rm -e OUT="${1:-shot}" -e PIN="${5:-}" \
  -v "$P/config:/cfg:ro" -v "$P/wallpapers:/wp:ro" -v "$T/out:/out" \
  dusk-rig dbus-run-session -- bash /cfg/test/rig.sh "${2:-idle}" "${3:-07-wolf-moon}" "${4:-14}" 2>&1 | tail -n 1
echo "--- Eww errors and warnings (the Glycin sandbox line is container noise)"
grep -i -E "error|warn" "$T/out/eww-daemon.log" | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-200 | sort | uniq -c | sort -rn | head -8 || true
echo "screenshot: $T/out/${1:-shot}.png"
