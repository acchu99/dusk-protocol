#!/usr/bin/env bash
# Dusk Protocol installer. Run this ON THE LAPTOP, from this folder.
#
#   ./install.sh --check      look for missing packages and fonts, change nothing
#   ./install.sh --dry-run    show every step, change nothing
#   ./install.sh              back up, install, switch the panels over
#   ./install.sh --fonts      also download Oxanium, Doto and DotGothic16 (Google Fonts)
#   ./install.sh --no-start   install files only, do not touch running services
#
# Everything it replaces is copied to ~/.local/share/dusk/backup-<time> first.
# Undo with ./uninstall.sh.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
UNITS="$CFG/systemd/user"
BK="$HOME/.local/share/dusk/backup-$(date +%Y%m%d-%H%M%S)"
DRY=0; CHECK=0; FONTS=0; START=1
for a in "$@"; do
  case "$a" in
    --dry-run) DRY=1 ;; --check) CHECK=1 ;; --fonts) FONTS=1 ;; --no-start) START=0 ;;
    -h|--help) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown option: $a"; exit 2 ;;
  esac
done
say() { printf '\033[1m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[33m !!\033[0m %s\n' "$*"; }
run() { if [ "$DRY" = 1 ]; then printf '    would run: %s\n' "$*"; else "$@"; fi; }
have_systemd() { command -v systemctl >/dev/null 2>&1 && systemctl --user show-environment >/dev/null 2>&1; }

# ---------- 1. preflight ----------
say "Checking requirements"
missing=0
for c in waybar eww python3 jq curl; do
  if command -v "$c" >/dev/null 2>&1; then printf '    ok       %s\n' "$c"; else printf '    MISSING  %s\n' "$c"; missing=1; fi
done
for c in playerctl checkupdates xdg-open; do
  command -v "$c" >/dev/null 2>&1 || warn "$c not found (optional: media controls / update count / click-to-open will not work)"
done
if command -v fc-list >/dev/null 2>&1; then
  families="$(fc-list : family 2>/dev/null || true)"
  for f in "Oxanium" "Doto" "DotGothic16" "Inter" "JetBrainsMono Nerd Font"; do
    grep -qi "$f" <<< "$families" || warn "font not installed: $f  (run ./install.sh --fonts, or the panels fall back to Inter / mono)"
  done
fi
if [ "$missing" = 1 ]; then
  warn "Install the missing packages first, for example:  sudo pacman -S --needed waybar eww python jq curl playerctl pacman-contrib"
  [ "$CHECK" = 1 ] || exit 1
fi
[ "$CHECK" = 1 ] && { say "Check only: nothing was changed."; exit 0; }
if pgrep -f 'SteamLaunch AppId=' >/dev/null 2>&1; then
  warn "A Steam game looks like it is running. The panels restart during install; the game itself is not touched."
fi

# ---------- 2. fonts (opt-in) ----------
if [ "$FONTS" = 1 ]; then
  say "Downloading fonts to ~/.local/share/fonts/dusk"
  FD="$HOME/.local/share/fonts/dusk"; run mkdir -p "$FD"
  G="https://github.com/google/fonts/raw/main/ofl"
  run curl -fsSL -o "$FD/Oxanium.ttf" "$G/oxanium/Oxanium%5Bwght%5D.ttf"
  run curl -fsSL -o "$FD/Doto.ttf" "$G/doto/Doto%5BROND%2Cwght%5D.ttf"
  run curl -fsSL -o "$FD/DotGothic16.ttf" "$G/dotgothic16/DotGothic16-Regular.ttf"
  run fc-cache -f "$FD"
fi

# ---------- 3. backup ----------
say "Backing up what will be replaced to $BK"
run mkdir -p "$BK/systemd"
for d in waybar conky dusk; do [ -e "$CFG/$d" ] && run cp -a "$CFG/$d" "$BK/$d"; done
for u in waybar-top waybar-left conky dusk-sys dusk-panels; do
  [ -e "$UNITS/$u.service" ] && run cp -a "$UNITS/$u.service" "$BK/systemd/"
done
if have_systemd && [ "$DRY" = 0 ]; then
  for u in waybar-top waybar-left conky; do
    printf '%s %s\n' "$u" "$(systemctl --user is-enabled "$u.service" 2>/dev/null || echo unknown)" >> "$BK/units.txt"
  done
fi

# ---------- 4. files ----------
say "Installing panel files to $CFG/dusk"
run mkdir -p "$CFG/dusk" "$CFG/waybar" "$UNITS"
run cp -a "$HERE/dusk/scripts" "$HERE/dusk/eww" "$CFG/dusk/"
if [ -e "$CFG/dusk/dusk.json" ]; then
  warn "Keeping your existing $CFG/dusk/dusk.json (new defaults saved next to it as dusk.json.new)"
  run cp "$HERE/dusk/dusk.json" "$CFG/dusk/dusk.json.new"
else
  run cp "$HERE/dusk/dusk.json" "$CFG/dusk/dusk.json"
fi
run chmod +x "$CFG"/dusk/scripts/*

say "Installing the top bar to $CFG/waybar (config.jsonc, style.css)"
run cp "$HERE/waybar/config.jsonc" "$HERE/waybar/style.css" "$CFG/waybar/"
# keep the launcher glyph from the old bar (the CachyOS logo) if there was one
if [ "$DRY" = 0 ] && [ -f "$BK/waybar/config.jsonc" ]; then
  python3 - "$BK/waybar/config.jsonc" "$CFG/waybar/config.jsonc" <<'PY' || true
import json, re, sys
old, new = sys.argv[1], sys.argv[2]
try:
    txt = re.sub(r'^\s*//.*$', '', open(old, encoding='utf-8').read(), flags=re.M)
    glyph = json.loads(txt)["custom/launcher"]["format"].strip()
except Exception:
    sys.exit(0)
if glyph and len(glyph) <= 2:
    s = open(new, encoding='utf-8').read()
    s = re.sub(r'("custom/launcher": \{\s*"format": ")[^"]*(")', lambda m: m.group(1) + glyph + m.group(2), s, count=1)
    open(new, 'w', encoding='utf-8').write(s)
    print("    kept your launcher icon from the old bar")
PY
fi

say "Installing systemd user units"
EWW_BIN="$(command -v eww || echo /usr/bin/eww)"; PY_BIN="$(command -v python3 || echo /usr/bin/python3)"
for u in dusk-sys dusk-panels; do
  if [ "$DRY" = 1 ]; then echo "    would write $UNITS/$u.service"
  else sed -e "s|@EWW@|$EWW_BIN|g" -e "s|@PYTHON@|$PY_BIN|g" "$HERE/systemd/user/$u.service" > "$UNITS/$u.service"; fi
done

# ---------- 5. switch over ----------
if [ "$START" = 0 ]; then say "Files installed. Services were not touched (--no-start)."; exit 0; fi
if ! have_systemd; then warn "No systemd user session here: files are installed but nothing was started."; exit 0; fi
say "Switching the panels over"
run systemctl --user daemon-reload
for u in waybar-left conky; do
  if systemctl --user cat "$u.service" >/dev/null 2>&1; then run systemctl --user disable --now "$u.service"; fi
done
run systemctl --user enable --now dusk-sys.service
run systemctl --user enable dusk-panels.service
run systemctl --user restart dusk-panels.service
if systemctl --user cat waybar-top.service >/dev/null 2>&1; then run systemctl --user restart waybar-top.service
else warn "waybar-top.service not found: start the bar with  waybar -c $CFG/waybar/config.jsonc -s $CFG/waybar/style.css"; fi

say "Done. Backup: $BK"
echo "    Panel logs:   journalctl --user -u dusk-panels -u dusk-sys -e"
echo "    Preview states without stressing the machine:"
echo "        systemctl --user stop dusk-sys; python3 $CFG/dusk/scripts/sys.py --demo red   (Ctrl-C, then: systemctl --user start dusk-sys)"
echo "    Roll back:    $HERE/uninstall.sh"
