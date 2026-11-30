# Setup brief: make the laptop match the mockup

You are setting up a CachyOS gaming laptop (COSMIC on Wayland, 1920×1080 @ 120 Hz) to look and behave like **`desktop-mockup.html`**.

## What to trust, in this order

1. **Safety rules** below. They beat everything else.
2. **`desktop-mockup.html`** is the visual target. The owner wants the machine set up like this.
3. **`DESIGN.md`** gives tokens, type, thresholds and behaviour (what a static mock cannot show). If it disagrees with the mockup on looks, the mockup wins. Its "Build notes" section describes the draft config, including compromises; those are not design goals.
4. **`config/`** is a **draft. Do not trust it.** It was written on a Mac and only ever rendered in a Linux container (headless sway, Waybar 0.15, Eww 0.5). It has never run on this laptop, on COSMIC, or under systemd. It differs from the mockup (full list below). Reuse what helps, rewrite what does not.

If something in the mockup cannot be done on COSMIC, tell the owner what and why, and propose the closest option. Do not silently drop it.

## Safety rules

- Back up `~/.config/waybar`, `~/.config/conky`, `~/.config/cosmic` and `~/.config/systemd/user` before changing anything.
- Read the live configs first. They may have changed since the design reference (30 Nov 2026).
- Do not kill the session or restart things while a game is running.
- Side panels stay on the **bottom** layer and **non-exclusive**, so fullscreen games cover them.
- **Never wake a sleeping dGPU.** Check `/sys/bus/pci/devices/0000:01:00.0/power/runtime_status` and skip `nvidia-smi` when it says `suspended`. GPU: GTX 1050 Ti Mobile, 4 GB, `nvidia-580xx`, Optimus with Intel HD 630.
- Keep the **COSMIC top panel disabled**: `~/.config/cosmic/com.system76.CosmicPanel/v1/entries` stays `["Dock"]`. Waybar is the top bar.
- Everything must come back after a reboot (systemd user units, as today) and survive wallpaper changes. Panels stay translucent.
- Fan 2 reads 0 rpm and is probably dead. Under load, show that as a warning, not as "off".
- Ask the owner before installing packages, replacing the dock with another program, or removing files.

## See the target

Open the mockup in a browser (it needs internet once, for Google Fonts). URL switches:

| Parameter | Values |
|---|---|
| `clean` | bare 1920×1080 desktop, no page chrome |
| `still` | freeze the live numbers |
| `load` | `idle`, `game`, `red` |
| `wp` | wallpaper id, e.g. `07-wolf-moon` (default) |
| `tab` | `deals`, `top`, `new` |
| `acc` | `match` (accent follows wallpaper; optional, default is crimson) |
| `win`, `view=before` | sample terminal window, old desktop (neither is part of the design) |

```bash
chromium --headless --hide-scrollbars --window-size=1920,1080 --virtual-time-budget=6000 --screenshot=target-idle.png "file://$PWD/desktop-mockup.html?clean&still&load=idle"
```

Compare each state with the real desktop (`cosmic-screenshot --interactive=false`). Do not call it done without side-by-side screenshots of idle, in game and redline.

## Mockup geometry (1920×1080)

| Piece | Position and size |
|---|---|
| Top bar | x 14 to 1906, y 10, height 42. Pills radius 21, 8px apart. Media pill truly centred |
| Left and right panels | x 16 and x 1532, width 372, **y 64 to 1066 (1002px tall)** |
| Cards | radius 18, padding 14×16, 10px apart |
| Dock | centred, 12px from bottom, height 66, radius 24, 48px tiles |

## Where the draft config differs from the mockup

`previews/06`, `07`, `08` show the draft running. `01`–`05` show the mockup. (`08` predates a small header-spacing and sleeping-gauge fix.) The container used a fake game library, a fake media player and demo sensor values.

### Layout and dock

| Mockup | Draft config |
|---|---|
| Panels 1002px tall, running down beside the dock | 956px, stopping above the dock, because the dock reserves that strip. To match: check whether COSMIC can let the dock stop reserving space (unverified), then set `:height "1002px"` in `eww.yuck` |
| Card gap 10, padding 14×16 | Gap 8, padding 12×16 |
| Restyled dock: 76% dark glass, radius 24, monochrome glyphs in tiles, separator after the 3 system buttons, crimson running bars | **Dock not touched.** Today: size 72, opacity 0.15, radius 160, icons `Tela-circle-red-gamer` (red circles). Config under `~/.config/cosmic/com.system76.CosmicPanel.Dock/v1/`. Opacity, size and radius look configurable; the tile styling may not be. Tell the owner what is possible |
| 20 new wallpapers | **Installer ignores them.** Copy `wallpapers/*.jpg` into the slideshow folder (`~/Pictures/wallpapers`, config `~/.config/cosmic/com.system76.CosmicBackground/v1/all`, 1200 s rotation). Ask whether to add to or replace the 21 old ones |

### Top bar

| Mockup | Draft config |
|---|---|
| Sunrise launcher icon | Arch glyph, or the old bar's launcher glyph if the installer finds one |
| 4 numbered workspaces, dots on occupied ones | Only the workspaces Waybar reports; no dots (support unconfirmed) |
| Line weather icon, "42°F Cloudy" | `wttr.in` emoji icon |
| CSS equaliser bars | Unicode block characters from `eq.sh` |
| Thin dividers and a bell in the status pill | No dividers; tray shows only real tray apps |
| Meters: label left, value right, fill under | One text string with a background fill in 5% steps |
| Compact network rate (`2.1k`) | Waybar's built-in format (`0.0B/s`). The sampler already provides `bar.net`, unused |

### Left panel (game deck)

| Mockup | Draft config |
|---|---|
| Corner brackets on the hero card, pulsing "live" dot | Neither; the live kicker only turns green |
| Live subtitle "Session started 14:43 · 87 h total · Steam" | "87 h total · Steam" |
| Short uppercase titles on shelf covers, hover border | Title only when art is missing; no hover border |
| Steam tab progress hairline | None. Tabs rotate every 9 s; clicking holds a tab (matches `DESIGN.md`) |
| Deal rows 41px | 35px min height |
| Each Epic row looks clickable | The whole Epic card opens the free-games page |

### Right panel (vitals)

| Mockup | Draft config |
|---|---|
| Clock 72px, blinking colon | 62px, static |
| Gauge ticks light up with the value, values animate | Static tick image; number 36px instead of 38 |
| Model names under each gauge | Moved into the history chart legend |
| Sleeping GPU chip "saving battery" | "power off". Prefer the mockup's wording |
| History chart 62px, always full | 46px, fills from the right over the first 60 s |
| One mirrored network chart (down above, up below) | Two stacked charts, each auto-scaled (Eww 0.5 rejected `flip-y`) |
| Battery cells 22px, process rows 23px | 18px, 22px |
| Grain texture on the glass, eased transitions | None |

## Known weak spots in the draft (check these)

- **Re-running `install.sh` breaks rollback.** A second run backs up the new files as if they were the old ones, and `uninstall.sh` picks the newest backup. Keep the first backup and pass it: `./uninstall.sh ~/.local/share/dusk/backup-<first-time>`.
- `uninstall.sh` restores the Waybar folder and re-enables the old left panel and Conky only. It leaves the new files and unit files in place.
- systemd steps (enable, disable, restart, both new units) have never executed.
- If `nvidia-smi` fails while the GPU is awake, `sys.py` shows it as asleep. It polls an awake GPU every 5 s, as the old `gpu.sh` did; check the card can still suspend.
- Sensor paths (coretemp, `hp` fan hwmon, battery, Wi-Fi name) follow the reference doc but have never read real hardware.
- Steam `localconfig.vdf` play times and Heroic `store/timestamp.json` fields are assumptions, tested only on fake files. Check hours, last played, covers and "now playing" against the real libraries (the HDD library and the Heroic games included).
- Play, cover, deal and tab clicks were never clicked.
- Memory and disk cell colour thresholds are hard-coded in `eww.yuck`, not read from `dusk.json`.
- Waybar here is 0.16 and Eww will be Arch's build; versions differ from the test.
- The `.in` templates and build script were not kept. Edit the files in `config/` directly. Icons in them are literal Nerd Font glyphs; do not let your editor mangle them.

## Data the mockup invents

Read these from the machine; never copy them from the mockup: hours played, "played 2 h ago", session times, Epic time left, track name, process list, all in-game and redline readings. Store lists are a 30 Nov snapshot. Covers are wallpaper crops (use real Steam and Heroic art). Icons are hand-drawn SVG stand-ins (use Nerd Font glyphs, or the mockup's SVG sprite where a closer match matters).

## Using the draft installer

```bash
cd config
./install.sh --check
```

```bash
./install.sh --dry-run
```

`./install.sh --fonts` installs and also downloads Oxanium, Doto and DotGothic16. Inter and JetBrainsMono Nerd Font are expected already. Packages: `waybar eww python jq curl playerctl pacman-contrib`. Details: `config/README.md`. After a config edit, `config/test/run.sh` (needs Docker) renders it in a throwaway desktop; the real check is still the laptop.

## Fresh install or a different machine

The draft assumes the 30 Nov 2026 setup already exists. This repo does **not** contain the rest of it, so on a reinstall or new hardware:

1. **Packages and fonts.** The list above, plus Inter and JetBrainsMono Nerd Font.
2. **`config/dusk/dusk.json`.** Check every value: `cpu_name`, `gpu_name`, `gpu_pci`, `gpu_vram_mib`, the `coretemp` and `hp` hwmon names, the "Games HDD" mount path (set it to your own, e.g. `/run/media/USER/GAMES-DISK`), store country. If `~/.config/dusk/dusk.json` already exists, the installer keeps it.
3. **GPU and display assumptions.** `sys.py` reads NVIDIA through `nvidia-smi`; another GPU vendor needs code changes. Geometry assumes one 1920×1080 screen (`:monitor 0` in `eww.yuck`).
4. **`waybar-top.service`.** The installer only restarts it. If it is missing, create `~/.config/systemd/user/waybar-top.service` with the content below, then run `systemctl --user daemon-reload` and `systemctl --user enable --now waybar-top.service`.

```ini
[Unit]
Description=Waybar top pill bar
PartOf=graphical-session.target
After=graphical-session.target cosmic-session.target
Requisite=graphical-session.target
StartLimitIntervalSec=0

[Service]
Type=simple
ExecStartPre=/bin/sleep 2
ExecStart=/usr/bin/waybar -c %h/.config/waybar/config.jsonc -s %h/.config/waybar/style.css
Restart=always
RestartSec=2

[Install]
WantedBy=graphical-session.target
```

5. **COSMIC settings** (none are in this repo):
   - Top panel off: `~/.config/cosmic/com.system76.CosmicPanel/v1/entries` is `["Dock"]`.
   - Dock before this redesign: bottom, floating, size 72, spacing 4, margin 6, radius 160, opacity 0.15, no autohide. Pinned: Steam, Heroic, Firefox, Files, Store, Settings, Terminal.
   - Dark theme, accent `#E1152C`, UI font Inter, monospace JetBrainsMono Nerd Font.
   - Icon theme before this redesign: `Tela-circle-red-gamer`. It is not in this repo; ask the owner where it came from.
   - Wallpaper slideshow: see the table above.

