#!/bin/sh
# Waybar micro-meter: bar.sh cpu|gpu|ram|net  -> JSON from the sampler's file.
f="$XDG_RUNTIME_DIR/dusk/sys.json"
if [ -f "$f" ]; then
  age=$(( $(date +%s) - $(stat -c %Y "$f" 2>/dev/null || echo 0) ))
  if [ "$age" -lt 20 ] && out=$(jq -ce --arg k "$1" '.bar[$k] | if type == "string" then {text: .} else . end' "$f" 2>/dev/null); then echo "$out"; exit 0; fi
fi
[ "$1" = net ] && { echo '{"text":"--"}'; exit 0; }
label=$(printf '%s' "$1" | tr '[:lower:]' '[:upper:]')
printf '{"text":"<span size=\\"x-small\\" alpha=\\"55%%\\">%s</span> --","class":["p0","asleep"]}\n' "$label"
