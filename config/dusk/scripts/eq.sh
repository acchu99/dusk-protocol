#!/usr/bin/env bash
# Waybar equaliser: four dancing bars while something plays, still bars when
# paused, nothing when no player is open. Checks the player every 2 seconds.
bars=(▁ ▂ ▃ ▄ ▅ ▆ ▇)
i=0; state=""
while :; do
  if (( i % 8 == 0 )); then state=$(playerctl status 2>/dev/null); fi
  i=$(( i + 1 ))
  case "$state" in
    Playing) echo "${bars[RANDOM % 7]}${bars[RANDOM % 7]}${bars[RANDOM % 7]}${bars[RANDOM % 7]}"; sleep 0.25 ;;
    Paused)  echo "▂▃▂▁"; sleep 2; i=0 ;;
    *)       echo ""; sleep 2; i=0 ;;
  esac
done
