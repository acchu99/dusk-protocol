#!/bin/sh
# Prints the sampler's latest document for Eww. Falls back to an empty one if
# the sampler (dusk-sys.service) is not running or its file has gone stale.
f="$XDG_RUNTIME_DIR/dusk/sys.json"
if [ -f "$f" ]; then
  age=$(( $(date +%s) - $(stat -c %Y "$f" 2>/dev/null || echo 0) ))
  [ "$age" -lt 20 ] && cat "$f" && exit 0
fi
cat "$HOME/.config/dusk/eww/empty-sys.json"
