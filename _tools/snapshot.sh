#!/usr/bin/env bash
# Take or list a timestamped snapshot of every user config Dusk Protocol touches.
#
#   bash _tools/snapshot.sh create [label]    copy the configs to ~/.local/share/dusk/snapshots/<time>[-label]
#   bash _tools/snapshot.sh list              show snapshots, oldest first
#
# Unlike config/install.sh (which backs up waybar, conky, dusk and a few units), this also
# copies the COSMIC settings, the whole user systemd folder and the Dusk-mono icon theme's
# index. Snapshots live in their own folder, so config/uninstall.sh (which looks for
# backup-* directly under ~/.local/share/dusk) never picks one up by mistake.
# Never deletes anything. Read-only on the live configs.
set -euo pipefail

CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
ROOT="${DUSK_SNAPSHOT_DIR:-$HOME/.local/share/dusk/snapshots}"

# live paths worth keeping; anything missing is recorded as absent, not an error
SOURCES=(
  "$CFG/waybar"
  "$CFG/conky"
  "$CFG/cosmic"
  "$CFG/dusk"
  "$CFG/systemd/user"
  "$HOME/.local/share/icons/Dusk-mono/index.theme"
)

hash_cmd() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$@"
  else shasum -a 256 "$@"; fi
}

create() {
  local label="${1:-}" stamp dest
  if [ -n "$label" ] && ! [[ "$label" =~ ^[a-z0-9-]+$ ]]; then
    echo "label must be lowercase letters, digits and dashes" >&2; exit 2
  fi
  stamp="$(date +%Y%m%d-%H%M%S)"
  dest="$ROOT/$stamp${label:+-$label}"
  [ ! -e "$dest" ] || { echo "snapshot already exists: $dest" >&2; exit 1; }
  mkdir -p "$dest"
  : > "$dest/manifest.txt"
  for src in "${SOURCES[@]}"; do
    if [ -e "$src" ]; then
      # keep the path relative to $HOME so a restore knows where each piece belongs
      rel="${src#"$HOME"/}"
      mkdir -p "$dest/files/$(dirname "$rel")"
      cp -a "$src" "$dest/files/$rel"
      printf 'present  %s\n' "$rel" >> "$dest/manifest.txt"
    else
      printf 'absent   %s\n' "${src#"$HOME"/}" >> "$dest/manifest.txt"
    fi
  done
  if command -v systemctl >/dev/null 2>&1; then
    for u in waybar-top waybar-left conky dusk-sys dusk-panels; do
      printf '%s enabled=%s active=%s\n' "$u" \
        "$(systemctl --user is-enabled "$u.service" 2>/dev/null || echo unknown)" \
        "$(systemctl --user is-active "$u.service" 2>/dev/null || echo unknown)" >> "$dest/units.txt"
    done
  fi
  # checksums let a later restore prove the copy is intact
  (cd "$dest/files" && find . -type f | sort | while IFS= read -r f; do hash_cmd "$f"; done) > "$dest/sha256.txt"
  echo "$dest"
}

list() {
  [ -d "$ROOT" ] || { echo "no snapshots in $ROOT"; return 0; }
  find "$ROOT" -mindepth 1 -maxdepth 1 -type d | sort | while read -r d; do
    printf '%s  (%s files)\n' "$d" "$(find "$d/files" -type f 2>/dev/null | wc -l | tr -d ' ')"
  done
}

case "${1:-}" in
  create) create "${2:-}" ;;
  list) list ;;
  *) sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
