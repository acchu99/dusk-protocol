#!/bin/sh
# Health-report button state for Eww. Reads the report script's last.json; never fails.
f="${XDG_STATE_HOME:-$HOME/.local/state}/pc-health/last.json"
if [ ! -x "$HOME/.local/bin/pc-health-report" ]; then
  echo '{"state": "missing", "chip": "off", "label": "", "tip": "pc-health-report is not installed"}'; exit 0
fi
if [ -f "$f" ]; then
  age=$(( $(date +%s) - $(stat -c %Y "$f" 2>/dev/null || echo 0) ))
  if grep -q '"state": *"running"' "$f" && [ "$age" -gt 300 ]; then
    echo '{"state": "none", "chip": "off", "label": "stopped", "tip": "The last check did not finish. Click to run it again."}'; exit 0
  fi
  cat "$f"; exit 0
fi
echo '{"state": "none", "chip": "off", "label": "never run", "tip": ""}'
