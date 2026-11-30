#!/bin/sh
# Waybar updates chip: hidden when the system is up to date.
n=$(checkupdates 2>/dev/null | wc -l)
if [ "$n" -gt 0 ]; then
  printf '{"text":" %s","tooltip":"%s package updates","class":"pending"}\n' "$n" "$n"
else
  echo '{"text":""}'
fi
