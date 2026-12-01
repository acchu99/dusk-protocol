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
| Network header | The NETWORK header shows the Wi-Fi name and a masked address (`•••.•••.•••.•••`) until the mouse hovers it, then the local IP (Eww `eventbox` + `net_reveal` var, text from `net.ssid` / `net.ip` / `net.label_masked` in `sys.py`; `net.label` kept). Not yet checked on the laptop. The Waybar `network` module only shows `{essid} {ipaddr}` in its hover tooltip, left as is |
| Left and right panels | x 16 and x 1532, width 372, **y 64 to 1066 (1002px tall)** |
| Cards | radius 18, padding 14×16, 10px apart |
| Dock | centred, 12px from bottom, height 66, radius 24, 48px tiles |

## Where the config still differs from the mockup

The configs are now installed on the laptop (CachyOS, COSMIC 1.x, cosmic-comp 1.11, Waybar 0.16, Eww `0.5.0 d87c2fd` = v0.6.0 tag, wayland only). The second round of edits (panel geometry, covers, brackets, gauges, bar details, mono dock icons) has **not been seen on screen yet**: check it against `.laptop-shots`-style screenshots before trusting it. Operator-side dock changes already made: opacity 0.76, radius 24, size Custom(48), margin 12, `exclusive_zone false`.

### Changed in the second round (verify on the laptop)

| Area | Change |
|---|---|
| Panels | 1002px tall (y 64 to 1066), card gap 10, card padding 14×16, beside the dock (it no longer reserves space) |
| Shelf | Short uppercase title on every cover (`games.py` `short_title`), darker bottom gradient, accent border on hover |
| Hero | Top-left and top-right corner brackets; live subtitle "Session started HH:MM · N h total · Steam" |
| Steam card | Hairline under the tabs fills over the 9 s rotation (`phase.sh`, 1 s poll); hidden while a tab is held. Deal rows 41px. Valve hardware (Steam Deck, Machine, Frame, Controller, Link, Valve Index) filtered out in `store.py` |
| Epic | Each row opens its own store page (`/p/<slug>` from `offerMappings` / `catalogNs` / `productSlug`), else the free-games page. The header opens the free-games page |
| Clock | 72px in class `clk-num` (renamed from `big`, which clashed with `.seg.big`), colon blinks once a second (class toggled from the same 1 s poll). Re-check on screen that all dot rows render |
| Gauges | Number 38px, model name under each gauge, legend is "— CPU — GPU", sleeping GPU shows `zZ`, "asleep", "saving battery" |
| Charts and rows | History chart 62px, battery cells 22px, process rows 23px |
| Network chart | One block with a midline. Upload is drawn hanging from the midline by feeding the graph `100 - up%` (`up_inv`), both directions share one 60 s scale (`down_pct`, `up_inv` from `sys.py`) |
| Fans | Both fans listed. Fan 2 shows "FAN 2 idle" at rest and the amber "FAN 2 stalled" only when CPU load > 30 % or CPU temp > 70 °C while fan 1 spins |
| Round 3 | Cover titles wrap at 104px instead of ellipsizing (`games.py` keeps "ENHANCED" for GTA V). Hero title drops edition suffixes (`clean_title`). Steam top sellers / new releases top up from the store search (games only) when the featured list is short after the hardware filter. Bar network rate is "939", "2.1k", "12k", "1.4M". Weather glyph has a gap. `make-mono-icons.sh` recolours every red hex anywhere in each SVG (verify CosmicLauncher in the dock) |
| Round 4 (text truncation) | The clock and cover titles were not clipped, they were ellipsized: GTK showed "…" for the 72px Doto hour/minute labels and "GTA V ENH…" on covers. Fix: `:show-truncated false` on the clock labels and cover titles, the clock's fixed `:width 150` dropped, and the day / JP / date column set to `:halign "start"` so it takes the remaining width. The same flag is on every label that must never ellipsize (chips, gauge value / caption / model, network speeds and units, meter and disk lines, battery percent, Steam price / sub-price / badge, Epic "left" text, process percent, chart legend). Epic titles, Steam names, process names, hero text, the network label and the kernel string keep `:limit-width` and may ellipsize. Verified on the laptop on 30 Nov 2026 (not in Docker): 72px clock renders in full (18:13, blinking colon, date column fits), cover wraps to "GTA V / ENHANCED", no Eww errors. Other labels were not individually checked at real data lengths |
| Round 4 (vitals fit) | Right panel was taller than 1002px (Power footer cut off). Clock card trimmed to about the mockup height (~84px: label margins -12px top/bottom, padding 10px). Core gauges now match the mockup order: gauge, chips (temp / GHz, VRAM), then model name; chips pulled up 10px into the empty bottom of the 270° arc and the tick dial 4px closer to the header. Not yet seen on screen: check the Power footer is visible and no Doto digit is clipped by the negative margins (if it is, use -8px). Core/Memory/Storage/Network/Power padding left as is, so if the footer is still cut, trim `.clk-num label` margin or `.line` / `.under` margins first |
| Top bar | Sunrise launcher glyph; line weather icon (Material Design weather glyphs by condition, night variant after 20:00) and "42°F Cloudy"; compact network rate from `bar.net` next to the Wi-Fi icon; bell and two thin dividers in the status pill; dim "Nothing playing"; occupied-workspace dot; bolder equaliser |
| Dock icons | `config/dock/make-mono-icons.sh` builds the `Dusk-mono` icon theme (dark tile, faint border, light grey glyph). It does not switch the COSMIC icon theme; the operator sets `icon_theme` |

### Still different

| Mockup | Config |
|---|---|
| Hero brackets: two (top left, top right). The brief asked for four; the mockup (`<i class="tk a"> <i class="tk b">`) and DESIGN.md have two, and bottom brackets would sit on the title and Play button | Two, as in the mockup |
| Top bar: date/time pill, then power button | Top bar has no date/time; the clock lives in the right panel. The far-right pill is the power button only |
| Pulsing "live" dot on the hero | Not done; the kicker only turns green |
| Mirrored network chart with fill below the line | Upload is a line only. Eww 0.6.0 had no usable `flip-y` here (0.5 rejected it) and GTK3 CSS has no transforms, so the chart is built from two graphs and an inverted series; the area below the upload line is not filled |
| 4 numbered workspaces, dots on occupied ones | COSMIC workspaces are dynamic and Waybar's `ext/workspaces` lists only existing ones. Not invented. Waybar has no "occupied" class, so every listed inactive workspace gets the dot (COSMIC's trailing empty workspace also gets one) |
| Bell with notification count | Static bell glyph; COSMIC has no simple CLI for the count. Click opens `cosmic-settings notifications` (unverified) |
| CSS equaliser bars (animated heights) | Unicode block characters from `eq.sh`; GTK3 CSS in Waybar cannot animate heights |
| Meters: label left, value right, fill under | One text string with a background fill in 5% steps |
| Gauge ticks light up with the value, values animate | Static tick image |
| Grain texture on the glass, eased transitions | None |
| History chart always full | Fills from the right over the first 60 s |
| Dock: separator after the 3 system buttons, crimson running bars | Not controllable from here; tile, border and glyph colours come from `Dusk-mono` |
| 20 new wallpapers | **Installer ignores them.** Copy `wallpapers/*.jpg` into the slideshow folder (`~/Pictures/wallpapers`, config `~/.config/cosmic/com.system76.CosmicBackground/v1/all`, 1200 s rotation). Ask whether to add to or replace the 21 old ones |
| Memory and disk cell thresholds from `dusk.json` | Hard-coded in `eww.yuck` |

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

