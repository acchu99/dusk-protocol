#!/bin/sh
# Waybar weather from wttr.in: Nerd Font line icon, temperature, condition ("42°F Cloudy").
w=$(curl -sf --max-time 10 'https://wttr.in/?format=%t|%C') || { echo '{"text":""}'; exit 0; }
h=$(date +%H)
night=false
if [ "$h" -ge 20 ] || [ "$h" -lt 6 ]; then night=true; fi
printf '%s' "$w" | jq -Rc --argjson night "$night" '
  split("|") as $f
  | ($f[0] // "" | gsub("^\\+"; "")) as $temp
  | ($f[1] // "") as $cond
  | ($cond | ascii_downcase) as $c
  | (if   ($c | test("thunder"))              then "󰖓"
     elif ($c | test("snow|sleet|blizzard|ice")) then "󰖘"
     elif ($c | test("heavy|torrential"))     then "󰖖"
     elif ($c | test("rain|drizzle|shower"))  then "󰖗"
     elif ($c | test("fog|mist|haze"))        then "󰖑"
     elif ($c | test("partly"))               then "󰖕"
     elif ($c | test("cloud|overcast"))       then "󰖐"
     elif ($c | test("wind"))                 then "󰖝"
     elif ($c | test("sunny|clear"))          then (if $night then "󰖔" else "󰖙" end)
     else "󰖕" end) as $icon
  | if $temp == "" then {text: ""} else
    { text: ("<span font_family=\"JetBrainsMono Nerd Font\" size=\"large\" foreground=\"#ADA39D\">" + $icon + "</span><span size=\"small\"> </span> " + $temp
             + (if $cond != "" then " <span color=\"#ADA39D\" size=\"small\">" + ($cond | @html) + "</span>" else "" end)),
      tooltip: ($cond + " " + $temp) } end'
