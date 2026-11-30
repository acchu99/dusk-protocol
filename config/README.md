# Dusk Protocol: draft configs

> **Draft.** The target is `../desktop-mockup.html`. Read `../AGENTS.md` for the full list of differences and known weak spots before installing.

A first implementation of the design: a restyled Waybar top bar, and two Eww panels (game deck, vitals) that replace the second Waybar and Conky. It renders in a test container; it has not run on the laptop.

`../previews/06-real-config-in-game.png`, `07` and `08` are screenshots of these configs running, not the HTML mock (`08` predates a small header-spacing and sleeping-gauge fix).

## Install (on the laptop)

Clone the repo (or copy this `config` folder) onto the laptop, then from inside `config`:

```bash
./install.sh --check
```

```bash
./install.sh --fonts
```

On a fresh install, first read [the fresh-install steps](../AGENTS.md#fresh-install-or-a-different-machine): the installer expects `waybar-top.service` to exist already, and `dusk/dusk.json` holds values for one specific laptop; machine-specific values live in `~/.config/dusk/dusk.json`.

`--check` only reports missing packages and fonts. The second command installs everything and downloads the three display fonts (Oxanium, Doto, DotGothic16) from Google Fonts; leave `--fonts` off to skip that. `--dry-run` prints every step without doing it.

Packages it expects: `waybar eww python jq curl`, plus `playerctl` and `pacman-contrib` (for `checkupdates`), which the old bar already used. If `eww` is not in your repos, install it from the AUR.

### What the installer changes

| Step | Detail |
|---|---|
| Backup | Copies `~/.config/waybar`, `~/.config/conky` and the old unit files to `~/.local/share/dusk/backup-<time>` |
| Top bar | Replaces `~/.config/waybar/config.jsonc` and `style.css`. Keeps your launcher icon from the old config. `left.jsonc` / `left.css` are left alone |
| Panels | Adds `~/.config/dusk/` (Eww config, scripts, `dusk.json`). Nothing goes in `~/.config/eww` |
| Services | Adds `dusk-sys.service` (sampler) and `dusk-panels.service` (Eww). Disables `waybar-left.service` and `conky.service`. Restarts `waybar-top.service` |

It does not touch the COSMIC dock, the COSMIC top-panel setting or the wallpapers. The old `gpu.sh` is left in place but not used: `sys.py` does the same "is the dGPU asleep" check itself.

### Undo

```bash
./uninstall.sh
```

Stops the new panels, restores the backed-up Waybar files and re-enables the old left panel and Conky. It leaves the new files in place.

**If you ran `install.sh` more than once**, the newest backup holds the new files, not your old ones. Pass the first backup instead:

```bash
./uninstall.sh ~/.local/share/dusk/backup-<first-time>
```

## How it fits together

- `dusk/scripts/sys.py` samples the machine every 2 s and writes `$XDG_RUNTIME_DIR/dusk/sys.json`. The Eww vitals panel and the three Waybar micro-meters both read that one file, so the bar and the panel always agree. It only calls `nvidia-smi` when the dGPU is already awake.
- `dusk/scripts/games.py` reads the Steam and Heroic libraries (covers, hours, last played, what is running now).
- `dusk/scripts/store.py` fetches Epic freebies and the Steam lists every 3 hours and keeps the last good answer for when you are offline.
- Both panels are bottom-layer, non-exclusive windows, so fullscreen games cover them, as before.

## Tuning

| What | Where |
|---|---|
| Disks shown, GPU PCI address, hwmon names, CPU/GPU labels, shelf size, store rows, alert thresholds | `~/.config/dusk/dusk.json`, then `systemctl --user restart dusk-sys` |
| Panel height and position | `PANEL GEOMETRY` at the bottom of `~/.config/dusk/eww/eww.yuck` (1002px, y 64 to 1066; the dock must have `exclusive_zone false`) |
| Colours and type | Tokens at the top of `eww.scss` and `style.css` |
| Preview the alert states | `systemctl --user stop dusk-sys`, then `python3 ~/.config/dusk/scripts/sys.py --demo red` (or `game`, `idle`); Ctrl-C and start the service again when done |

Eww picks up edits to `eww.yuck` / `eww.scss` on save. Logs: `journalctl --user -u dusk-panels -u dusk-sys -e`.

## What was tested, and what was not

Tested in a Linux container (headless sway, Waybar 0.15, Eww 0.5), with a fake Steam/Heroic library laid out like yours and live Epic, Steam and weather data:

- Both panels and the bar render in idle, in-game and redline states; Eww's log is clean.
- The sampler's CPU, per-process, memory, disk and network maths against real `/proc`.
- The installer's check, dry-run and file-install paths, the launcher-icon carry-over, and the rollback dry-run.
- The exact start sequence `dusk-panels.service` uses, run by hand.

Not tested, because it needs your laptop:

- **COSMIC itself.** The container ran sway. Layer placement should match (same protocol as your current panels), but it is unconfirmed.
- **systemd.** The container has none, so enabling, disabling and restarting units has not actually run.
- **Your versions.** Waybar 0.16 and Arch's Eww may differ slightly from 0.15 / 0.5.
- **Hardware readings.** CPU temperature, fan rpm, `nvidia-smi`, battery and Wi-Fi name use the paths from the reference doc but have never read your hardware.
- **Real libraries.** Cover lookup and "now playing" detection ran only against the fake library.
- **Unchanged built-in Waybar modules** (tray, volume, battery, Wi-Fi) had nothing to show in the container.
- **Panel height.** 1002px assumes the dock no longer reserves space (`exclusive_zone false`). If a panel is cut off or stops short, change `:height`.

## Dock icons

`dock/make-mono-icons.sh` copies the `Tela-circle-red-gamer` icon theme to `~/.local/share/icons/Dusk-mono` and recolours it to match the mockup dock. It leaves the original alone and does not change the COSMIC setting; set the icon theme to `Dusk-mono` yourself.

## Re-render after an edit

`test/run.sh` repeats that container run, so you can check a change before installing it. It needs Docker, builds the `dusk-rig` image on first use, and uses current Alpine edge packages, so versions can drift:

```bash
./test/run.sh game game 07-wolf-moon
```

It writes `test/out/game.png` and prints any Eww errors.

## Where it differs from the mockup

The full, current list is in [`../AGENTS.md`](../AGENTS.md#where-the-draft-config-differs-from-the-mockup). The biggest gaps: the animated bits (equaliser, gauge ticks, grain) are static, the network chart has no fill below the midline, and several details of the top bar and panels are simplified.
