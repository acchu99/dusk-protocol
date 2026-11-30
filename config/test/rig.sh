#!/bin/bash
# usage: rig.sh <state> <wallpaper-id> <seconds>
STATE=${1:-idle}; WP=${2:-07-wolf-moon}; WAIT=${3:-9}
export HOME=/root XDG_RUNTIME_DIR=/tmp/xdg LANG=C.UTF-8
mkdir -p $XDG_RUNTIME_DIR ~/.config ~/.cache; chmod 700 $XDG_RUNTIME_DIR
# an "old" bar config so the installer has something to back up and a launcher glyph to keep
mkdir -p ~/.config/waybar ~/.config/conky
printf '{\n  // old bar\n  "custom/launcher": { "format": "\\uf31a ", "on-click": "x" }\n}\n' > ~/.config/waybar/config.jsonc
echo "old" > ~/.config/waybar/left.jsonc; echo "old" > ~/.config/conky/conky.conf
bash /cfg/install.sh --no-start > /out/install.log 2>&1 || echo "INSTALL FAILED"
grep -n -A1 '"custom/launcher"' ~/.config/waybar/config.jsonc | head -3 >> /out/install.log
ls ~/.local/share/dusk/*/ >> /out/install.log; cat ~/.config/systemd/user/dusk-panels.service | grep Exec >> /out/install.log
# --- fakes so every module has data ---
mkdir -p /usr/local/bin
cat > /usr/local/bin/playerctl <<'P'
#!/bin/sh
case "$1" in
  status) echo Playing ;;
  metadata) printf 'Rainy Checkpoint\ttofu.wav\t84000000\t221000000\n' ;;
esac
P
printf '#!/bin/sh\nseq 123\n' > /usr/local/bin/checkupdates
chmod +x /usr/local/bin/*
ST=~/.local/share/Steam; mkdir -p $ST/steamapps $ST/appcache/librarycache/292030 $ST/appcache/librarycache/812140 $ST/userdata/1/config
printf '"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"%s"\n\t}\n}\n' "$ST" > $ST/steamapps/libraryfolders.vdf
now=$(date +%s)
printf '"AppState"\n{\n\t"appid"\t"292030"\n\t"name"\t"The Witcher 3: Wild Hunt"\n\t"installdir"\t"The Witcher 3"\n\t"LastPlayed"\t"%s"\n}\n' $((now-7200)) > $ST/steamapps/appmanifest_292030.acf
printf '"AppState"\n{\n\t"appid"\t"812140"\n\t"name"\t"Assassin'"'"'s Creed Odyssey"\n\t"installdir"\t"ACO"\n\t"LastPlayed"\t"%s"\n}\n' $((now-3*86400)) > $ST/steamapps/appmanifest_812140.acf
printf '"AppState"\n{\n\t"appid"\t"1493710"\n\t"name"\t"Proton Experimental"\n\t"installdir"\t"Proton"\n}\n' > $ST/steamapps/appmanifest_1493710.acf
printf '"UserLocalConfigStore"\n{\n\t"Software"\n\t{\n\t\t"Valve"\n\t\t{\n\t\t\t"Steam"\n\t\t\t{\n\t\t\t\t"apps"\n\t\t\t\t{\n\t\t\t\t\t"292030"\n\t\t\t\t\t{\n\t\t\t\t\t\t"LastPlayed"\t"%s"\n\t\t\t\t\t\t"Playtime"\t"5160"\n\t\t\t\t\t}\n\t\t\t\t\t"812140"\n\t\t\t\t\t{\n\t\t\t\t\t\t"Playtime"\t"2460"\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n}\n' $((now-7200)) > $ST/userdata/1/config/localconfig.vdf
cp /wp/thumbs/07-wolf-moon.jpg $ST/appcache/librarycache/292030/library_hero.jpg
cp /wp/thumbs/05-eagle-dawn.jpg $ST/appcache/librarycache/812140/library_600x900.jpg
H=~/.config/heroic; mkdir -p $H/legendaryConfig/legendary $H/store $H/icons
cat > $H/legendaryConfig/legendary/installed.json <<J
{"gta5":{"title":"Grand Theft Auto V Enhanced","install_path":"/games/GTAV","is_dlc":false},"gow":{"title":"God of War","install_path":"/games/GoW","is_dlc":false}}
J
cat > $H/store/timestamp.json <<J
{"gta5":{"lastPlayed":"$(date -u -d "@$((now-7*86400))" +%Y-%m-%dT%H:%M:%S.000Z)","totalPlayed":6720},"gow":{"lastPlayed":"$(date -u -d "@$((now-14*86400))" +%Y-%m-%dT%H:%M:%S.000Z)","totalPlayed":1380}}
J
cp /wp/thumbs/14-sawtooth-sun.jpg $H/icons/gta5.jpg; cp /wp/thumbs/04-frostfjord.jpg $H/icons/gow.jpg
# --- compositor ---
cp /usr/bin/sway /tmp/sway
cat > /tmp/sway.conf <<C
output HEADLESS-1 resolution 1920x1080 bg /wp/$WP.jpg fill
default_border none
C
export WLR_BACKENDS=headless WLR_RENDERER=pixman WLR_LIBINPUT_NO_DEVICES=1 LIBSEAT_BACKEND=noop
/tmp/sway -c /tmp/sway.conf > /out/sway.log 2>&1 &
for i in $(seq 40); do ls $XDG_RUNTIME_DIR/wayland-* >/dev/null 2>&1 && break; sleep 0.25; done
export WAYLAND_DISPLAY=$(basename $(ls $XDG_RUNTIME_DIR/wayland-* | grep -v lock | head -1))
export SWAYSOCK=$(ls $XDG_RUNTIME_DIR/sway-ipc.* | head -1)
# a dummy bottom bar standing in for the COSMIC dock's reserved space
printf '{"layer":"top","position":"bottom","height":52,"exclusive":true,"modules-center":[]}\n' > /tmp/dock.json
printf 'window#waybar{background:transparent}' > /tmp/dock.css
waybar -c /tmp/dock.json -s /tmp/dock.css > /dev/null 2>&1 &
python3 ~/.config/dusk/scripts/sys.py --demo $STATE &
waybar -c ~/.config/waybar/config.jsonc -s ~/.config/waybar/style.css > /out/waybar.log 2>&1 &
sleep 1
# same sequence as dusk-panels.service
eww --config ~/.config/dusk/eww daemon --no-daemonize > /out/eww-daemon.log 2>&1 &
/bin/sh -c 'for i in 1 2 3 4 5 6 7 8 9 10 11 12; do eww --config ~/.config/dusk/eww ping >/dev/null 2>&1 && break; sleep 0.5; done; exec eww --config ~/.config/dusk/eww open-many deck vitals' >> /out/install.log 2>&1
[ -n "$PIN" ] && eww --config ~/.config/dusk/eww update pin=$PIN
sleep $WAIT
grim /out/${OUT:-shot}.png 2>> /out/sway.log
eww --config ~/.config/dusk/eww logs > /out/eww.log 2>&1 &
sleep 1
python3 ~/.config/dusk/scripts/games.py > /out/games.json 2>&1
swaymsg -t get_tree 2>/dev/null | jq -c '.. | objects | select(.type? == "output") | .layer_shell_surfaces? // empty' > /out/layers.json 2>/dev/null
echo done
