#!/usr/bin/env bash
# Dusk-mono: a monochrome copy of the Tela-circle-red-gamer dock icon theme.
#
# Copies ~/.local/share/icons/Tela-circle-red-gamer to ~/.local/share/icons/Dusk-mono and recolours it to
# match the mockup dock: dark glass rounded-square tile (rx 16 on the 64x64 viewBox, #17161c to #101014),
# a faint 1px light border instead of the crimson ring, and a light grey glyph (#E6E3EA to #BFBAC6)
# instead of the red gradient. The original theme is never modified.
#
# This script does NOT change the COSMIC icon theme. Set it yourself afterwards, for example:
#   cosmic-settings (Desktop > Appearance > Icons), or edit
#   ~/.config/cosmic/com.system76.CosmicTk/v1/icon_theme   ->   "Dusk-mono"
#
# Override the paths with ICON_SRC and ICON_DST (used for testing).
set -euo pipefail

SRC="${ICON_SRC:-$HOME/.local/share/icons/Tela-circle-red-gamer}"
DST="${ICON_DST:-$HOME/.local/share/icons/Dusk-mono}"
NAME="$(basename "$DST")"

[ -d "$SRC" ] || { echo "source theme not found: $SRC" >&2; exit 1; }
[ "$SRC" != "$DST" ] || { echo "source and destination are the same" >&2; exit 1; }
command -v python3 >/dev/null || { echo "python3 is required" >&2; exit 1; }

# Only overwrite a destination this script made earlier.
if [ -e "$DST" ]; then
  if grep -qs "^Name=$NAME\$" "$DST/index.theme"; then
    rm -rf "$DST"
  else
    echo "$DST exists and is not a $NAME theme; refusing to overwrite it" >&2
    exit 1
  fi
fi

mkdir -p "$(dirname "$DST")"
cp -a "$SRC" "$DST"

python3 - "$DST" "$NAME" <<'PY'
import os, re, sys

dst, name = sys.argv[1], sys.argv[2]

BG = ('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
      '<stop offset="0" stop-color="#17161c"/><stop offset="1" stop-color="#101014"/></linearGradient>')
RG = ('<linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">'
      '<stop offset="0" stop-color="#E6E3EA"/><stop offset="1" stop-color="#BFBAC6"/></linearGradient>')
TILE = '<rect x="3" y="3" width="58" height="58" rx="16" fill="url(#bg)"/>'
EDGE = '<rect x="3.5" y="3.5" width="57" height="57" rx="15.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>'

done = skipped = 0
for root, _, files in os.walk(dst):
    for f in files:
        if not f.endswith(".svg"):
            continue
        path = os.path.join(root, f)
        if os.path.islink(path):
            continue
        s = open(path, encoding="utf8").read()
        o = s
        s = re.sub(r'<radialGradient id="bg".*?</radialGradient>', BG, s, flags=re.S)
        s = re.sub(r'<linearGradient id="rg".*?</linearGradient>', RG, s, flags=re.S)
        s = re.sub(r'<circle[^>]*fill="url\(#bg\)"[^>]*/>', TILE, s)
        s = re.sub(r'<circle[^>]*stroke="#E1152C"[^>]*/>', EDGE, s, flags=re.I)
        s = re.sub(r'#ff8a95', '#E6E3EA', s, flags=re.I)
        # Any remaining crimson (inline style="stop-color:..", fill:/stroke: in style attributes, other gradients).
        RED = {'#e1152c': '#FFFFFF', '#ff3a50': '#E6E3EA', '#b80f22': '#BFBAC6', '#2a1216': '#101014'}
        s = re.sub(r'#(?:e1152c|ff3a50|b80f22|2a1216)\b', lambda m: RED[m.group(0).lower()], s, flags=re.I)
        if s == o or "<rect" not in s:
            print("skipped (does not follow the template):", path)
            skipped += 1
            continue
        left = re.findall(r'#(?:e1152c|ff3a50|b80f22|2a1216)\b', s, flags=re.I)
        if left:
            print("warning: leftover red in", path, sorted(set(left)))
        open(path, "w", encoding="utf8").write(s)
        done += 1

# index.theme: new name, inherit the original so any icon not recoloured still resolves.
idx = os.path.join(dst, "index.theme")
lines = open(idx, encoding="utf8").read().split("\n")
out, in_head, has_inh = [], False, False
for ln in lines:
    if ln.startswith("["):
        in_head = ln.strip() == "[Icon Theme]"
    if in_head and ln.startswith("Name="):
        ln = "Name=" + name
    elif in_head and ln.startswith("Inherits="):
        ln, has_inh = "Inherits=Tela-circle-red-gamer,Tela-circle-red,hicolor", True
    out.append(ln)
if not has_inh:
    i = next(k for k, ln in enumerate(out) if ln.strip() == "[Icon Theme]")
    out.insert(i + 1, "Inherits=Tela-circle-red-gamer,Tela-circle-red,hicolor")
open(idx, "w", encoding="utf8").write("\n".join(out))
print(f"recoloured {done} icon(s), skipped {skipped}")
PY

if command -v gtk-update-icon-cache >/dev/null; then
  gtk-update-icon-cache -f -t "$DST" || echo "gtk-update-icon-cache failed (non-fatal)" >&2
fi

echo "Created $DST. Now set the COSMIC icon theme to $NAME (this script does not do that)."
