#!/bin/sh
# Waybar now-playing: title, artist and a progress class (p0..p100 in steps of 5).
st=$(playerctl status 2>/dev/null)
case "$st" in
  Playing|Paused) ;;
  *) echo '{"text":"Nothing playing","class":["stopped","p0"]}'; exit 0 ;;
esac
playerctl metadata --format '{{title}}	{{artist}}	{{position}}	{{mpris:length}}' 2>/dev/null | head -n 1 |
jq -Rc --arg st "$st" '
  split("\t") as $f
  | (($f[0] // "") | if . == "" then "Unknown track" elif length > 30 then .[:29] + "…" else . end) as $t
  | (($f[1] // "") | if length > 18 then .[:17] + "…" else . end) as $a
  | (($f[2] // "0") | tonumber? // 0) as $pos
  | (($f[3] // "0") | tonumber? // 0) as $len
  | (if $len > 0 then (($pos / $len * 20) | round) * 5 else 0 end | if . > 100 then 100 elif . < 0 then 0 else . end) as $p
  | { text: ("<b>" + ($t | @html) + "</b>" + (if $a != "" then " <span alpha=\"60%\">· " + ($a | @html) + "</span>" else "" end)),
      class: [($st | ascii_downcase), "p\($p)"] }'
