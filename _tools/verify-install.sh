#!/usr/bin/env bash
# Read-only health check for an installed Dusk Protocol setup. Run it ON the target machine.
#
#   bash _tools/verify-install.sh [--out check.md]
#
# Prints one line per check (ok / WARN / FAIL). Exits 1 if anything FAILs. With --out it also
# writes a check.md whose first line is `pass` or `fail: <why>`, the format the stage contracts use.
# It changes nothing, and it never runs the discrete-GPU query tool: it only reads the kernel's
# runtime_status file, which does not wake a sleeping card.
set -uo pipefail

OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --out) OUT="${2:?--out needs a file}"; shift 2 ;;
    *) echo "usage: $0 [--out check.md]" >&2; exit 2 ;;
  esac
done

CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
RUN="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
fails=0; first=""; lines=()

note() { # level text
  lines+=("$1  $2")
  if [ "$1" = FAIL ]; then fails=$((fails + 1)); [ -n "$first" ] || first="$2"; fi
}
have() { command -v "$1" >/dev/null 2>&1; }

# 1. installed files
for f in dusk/eww/eww.yuck dusk/eww/eww.scss dusk/scripts/sys.py dusk/dusk.json waybar/config.jsonc waybar/style.css; do
  if [ -s "$CFG/$f" ]; then note ok "file $CFG/$f"; else note FAIL "missing or empty: $CFG/$f"; fi
done

# 2. dusk.json parses
if [ -s "$CFG/dusk/dusk.json" ]; then
  if python3 -c 'import json,sys; json.load(open(sys.argv[1]))' "$CFG/dusk/dusk.json" 2>/dev/null; then
    note ok "dusk.json is valid JSON"
  else
    note FAIL "dusk.json does not parse"
  fi
fi

# 3. units
if have systemctl && systemctl --user show-environment >/dev/null 2>&1; then
  for u in dusk-sys dusk-panels waybar-top; do
    st="$(systemctl --user is-active "$u.service" 2>/dev/null || true)"
    if [ "$st" = active ]; then note ok "unit $u is active"; else note FAIL "unit $u is ${st:-unknown}"; fi
  done
  for u in waybar-left conky; do
    st="$(systemctl --user is-active "$u.service" 2>/dev/null || true)"
    [ "$st" != active ] || note WARN "old unit $u is still active (two panels may overlap)"
  done
else
  note WARN "no systemd user session here: units not checked"
fi

# 4. sampler output is fresh (the bar and the panels both read it)
sj="$RUN/dusk/sys.json"
if [ -f "$sj" ]; then
  mt="$(stat -c %Y "$sj" 2>/dev/null || stat -f %m "$sj" 2>/dev/null || echo 0)"
  age=$(( $(date +%s) - mt ))
  if [ "$age" -lt 20 ]; then note ok "sys.json is ${age}s old"; else note FAIL "sys.json is ${age}s old (sampler stalled?)"; fi
else
  note FAIL "no $sj (dusk-sys not writing)"
fi

# 5. both Eww windows are open
if have eww && [ -d "$CFG/dusk/eww" ]; then
  aw="$(eww --config "$CFG/dusk/eww" active-windows 2>/dev/null || true)"
  for w in deck vitals; do
    if grep -qw "$w" <<< "$aw"; then note ok "eww window $w is open"; else note FAIL "eww window $w is not open"; fi
  done
else
  note WARN "eww not available: windows not checked"
fi

# 6. the COSMIC top panel stays disabled
ent="$CFG/cosmic/com.system76.CosmicPanel/v1/entries"
if [ -f "$ent" ]; then
  if [ "$(tr -d '[:space:]' < "$ent")" = '["Dock"]' ]; then note ok "COSMIC panel entries are [\"Dock\"]"
  else note FAIL "COSMIC panel entries changed: $(tr -d '\n' < "$ent")"; fi
else
  note WARN "no $ent: COSMIC panel entries not checked"
fi

# 7. discrete GPU: report only, never query
pci="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("gpu_pci",""))' "$CFG/dusk/dusk.json" 2>/dev/null || true)"
if [ -n "$pci" ] && [ -r "/sys/bus/pci/devices/$pci/power/runtime_status" ]; then
  note ok "gpu $pci runtime_status: $(cat "/sys/bus/pci/devices/$pci/power/runtime_status")"
else
  note WARN "gpu_pci in dusk.json is empty or not present on this machine"
fi

# 8. rollback material exists
snaps="$(find "$HOME/.local/share/dusk/snapshots" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l | tr -d ' ')"
baks="$(find "$HOME/.local/share/dusk" -maxdepth 1 -type d -name 'backup-*' 2>/dev/null | wc -l | tr -d ' ')"
if [ "$snaps" -gt 0 ]; then note ok "$snaps snapshot(s) in ~/.local/share/dusk/snapshots"; else note WARN "no snapshot: take one before changing anything"; fi
[ "$baks" -le 1 ] || note WARN "$baks installer backups: uninstall.sh would pick the newest, which may hold new files; pass the first one"

printf '%s\n' "${lines[@]}"
if [ -n "$OUT" ]; then
  {
    if [ "$fails" -eq 0 ]; then echo pass; else echo "fail: $fails check(s) failed, first: $first"; fi
    echo
    printf '%s\n' "${lines[@]}"
  } > "$OUT"
fi
[ "$fails" -eq 0 ]
