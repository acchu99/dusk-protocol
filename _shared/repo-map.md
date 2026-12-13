# Repo map: where each piece lives, where it installs, how to reload it

One home for "what controls what". Paths on the left are in this repo; the middle column is where `config/install.sh` puts them on the machine (`$CFG` is `~/.config`).

| Piece | Repo source | Live path | Reload after an edit |
|---|---|---|---|
| Top bar layout | `config/waybar/config.jsonc` | `$CFG/waybar/config.jsonc` | `systemctl --user restart waybar-top` |
| Top bar style | `config/waybar/style.css` | `$CFG/waybar/style.css` | same |
| Left deck and right vitals layout | `config/dusk/eww/eww.yuck` | `$CFG/dusk/eww/eww.yuck` | Eww reloads on save; else `systemctl --user restart dusk-panels` |
| Panel style | `config/dusk/eww/eww.scss` | `$CFG/dusk/eww/eww.scss` | same |
| Panel data (library, store, sampler, bar meters) | `config/dusk/scripts/` | `$CFG/dusk/scripts/` | `sys.py`: `systemctl --user restart dusk-sys`; the rest are polled by Eww |
| Machine values (disks, hwmon names, GPU address, store country, thresholds) | `config/dusk/dusk.json` | `$CFG/dusk/dusk.json` (installer keeps an existing one, new defaults land in `dusk.json.new`) | `systemctl --user restart dusk-sys` |
| Sampler and panel units | `config/systemd/user/*.service` (templates with `@EWW@`, `@PYTHON@`) | `$CFG/systemd/user/` | `systemctl --user daemon-reload`, then restart the unit |
| Top bar unit | not in the repo; text in [AGENTS.md](../AGENTS.md#fresh-install-or-a-different-machine) | `$CFG/systemd/user/waybar-top.service` | `daemon-reload`, `enable --now` |
| Dock icon theme | `config/dock/make-mono-icons.sh` | `~/.local/share/icons/Dusk-mono` (built from `Tela-circle-red-gamer`) | re-run the script; select the theme in COSMIC |
| Dock itself | not in the repo; COSMIC panel settings | `$CFG/cosmic/` (list it; per-panel folders hold the dock values) | COSMIC picks up setting changes |
| Wallpaper files | `wallpapers/*.jpg` (3840×2160) | a slideshow folder, default `~/Pictures/wallpapers/dusk` | pick the folder in COSMIC Settings |
| Wallpaper source | `wallpapers/src/` (`kit.js`, `scenes/*.js`, `build.py`, `render.sh`) | not installed | `python3 wallpapers/src/build.py [id]` |
| Design tokens, type, thresholds | [DESIGN.md](../DESIGN.md) | not installed | n/a |
| Visual target | `desktop-mockup.html` | not installed | open in a browser |

## Fixed facts

- Geometry (1920×1080): bar y 10, height 42, margins 14, pill gap 8. Panels 372px wide, y 64 to 1066 (1002px). Dock centred, 12px from the bottom, 66px tall, 48px tiles. Defined in `config/waybar/config.jsonc` and `PANEL GEOMETRY` at the bottom of `eww.yuck`.
- Both Eww windows are `deck` (left) and `vitals` (right), opened by `dusk-panels.service`. Both `:stacking "bottom"`, `:exclusive false`.
- One sampler (`sys.py`) writes `$XDG_RUNTIME_DIR/dusk/sys.json` every 2 s; the bar meters (`bar.sh`) and the vitals panel read that single file.
- Fonts: Inter and JetBrainsMono Nerd Font (expected), Oxanium, Doto, DotGothic16 (`install.sh --fonts`).
- Packages the installer expects: `waybar eww python jq curl`, plus `playerctl` and `pacman-contrib` for media and update counts.

## Deploying one edited file (instead of re-running the installer)

1. Snapshot ([backup.md](backup.md)).
2. Copy only the changed file from the repo to its live path with `cp`.
3. Reload as in the table, then verify with `_tools/verify-install.sh`.

## Checks the repo already ships

`config/install.sh --check` (packages and fonts), `config/install.sh --dry-run`, `config/uninstall.sh --dry-run`, `config/test/run.sh` (Docker render, screenshot in `config/test/out/`), `sys.py --demo idle|game|red`. Logs: `journalctl --user -u dusk-panels -u dusk-sys -e`.
