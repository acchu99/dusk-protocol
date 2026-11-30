#!/bin/sh
# Waybar weather from wttr.in: icon, temperature, condition.
w=$(curl -sf --max-time 10 'https://wttr.in/?format=%c|%t|%C') || { echo '{"text":""}'; exit 0; }
printf '%s' "$w" | jq -Rc '
  split("|") as $f
  | ($f[0] // "" | gsub("\\s+"; "")) as $icon
  | ($f[1] // "" | gsub("^\\+"; "")) as $temp
  | ($f[2] // "") as $cond
  | if $temp == "" then {text: ""} else
    { text: ($icon + " " + $temp + (if $cond != "" then "  <span color=\"#ADA39D\" size=\"small\">" + ($cond | @html) + "</span>" else "" end)),
      tooltip: ($cond + " " + $temp) } end'
