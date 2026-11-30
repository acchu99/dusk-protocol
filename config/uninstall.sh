#!/usr/bin/env bash
# Dusk Protocol rollback: stop the new panels and restore the newest backup
# made by install.sh (old Waybar bar, left game panel, Conky).
#   ./uninstall.sh [--dry-run] [backup-dir]
set -euo pipefail
CFG="${XDG_CONFIG_HOME:-$HOME/.config}"; UNITS="$CFG/systemd/user"
DRY=0; BK=""
for a in "$@"; do case "$a" in --dry-run) DRY=1 ;; *) BK="$a" ;; esac; done
run() { if [ "$DRY" = 1 ]; then printf '    would run: %s\n' "$*"; else "$@"; fi; }
if [ -z "$BK" ]; then BK="$(find "$HOME/.local/share/dusk" -maxdepth 1 -type d -name 'backup-*' 2>/dev/null | sort | tail -n 1)"; fi
[ -n "$BK" ] && [ -d "$BK" ] || { echo "No backup found in ~/.local/share/dusk. Nothing to restore."; exit 1; }
echo "==> Restoring from $BK"
run systemctl --user disable --now dusk-panels.service dusk-sys.service || true
if [ -d "$BK/waybar" ]; then
  run mkdir -p "$CFG/waybar"
  run cp -a "$BK/waybar/." "$CFG/waybar/"
fi
for u in waybar-left conky; do
  state="$(grep "^$u " "$BK/units.txt" 2>/dev/null | cut -d' ' -f2 || true)"
  if [ "$state" = "enabled" ] || { [ -z "$state" ] && [ -e "$UNITS/$u.service" ]; }; then run systemctl --user enable --now "$u.service" || true; fi
done
run systemctl --user restart waybar-top.service || true
echo "==> Old panels restored. The Dusk files stay in $CFG/dusk (remove that folder and"
echo "    $UNITS/dusk-*.service by hand if you want them gone)."
