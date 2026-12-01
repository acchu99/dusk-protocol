# Design System: Dusk Protocol

Desktop chrome for the CachyOS gaming laptop (COSMIC on Wayland, 1920×1080 @ 120 Hz).
Open `desktop-mockup.html` to see it running. **The mockup is the visual target:** where it and this file disagree on looks, the mockup wins. This file adds what a static mock cannot show (thresholds, behaviour, reasons). The draft configs differ from both; see `AGENTS.md`.

## Product context

- **What this is:** the four pieces of chrome that sit on the wallpaper: top bar, left game panel, right system panel, dock.
- **Who it's for:** one person, at a desk or on the couch, glancing at the screen between matches.
- **The one thing to remember:** *you can read the whole machine in one glance, and it looks like a late-night save point.*
- **What was wrong before:** every value was 10px red-or-white mono text at the same weight. Nothing ranked above anything else, three of the five graphs were empty boxes, and red meant "decoration", so it could never mean "look here".

## Aesthetic direction

- **Direction:** retro-futurist HUD, softened. Rev-counter gauges and counted cells from the cockpit side; warm cream ink, film grain and a dot-matrix clock from the lofi side.
- **Decoration level:** intentional. Grain on the glass, tick rings on the gauges, two corner brackets on the hero art. Nothing else.
- **Mood:** 2 AM, rain outside, the game is paused. Calm when the machine is calm, loud only when it is hot.

## Color

Approach: restrained. One brand colour, one second series, three status colours. **Colour appears only when it means something.**

| Token | Value | Use |
|---|---|---|
| `accent` | `#E1152C` | Brand crimson (unchanged, so the dock and COSMIC accent still match). Active workspace, Play, power, deep-discount badges, the red zone on gauges. |
| `accent-hi` / `hot` | `#FF4D5E` | Crimson for small text and icons on dark glass (the base crimson is too dark at 11px). Also the critical state. |
| `text` | `#F3ECE2` | Warm cream. All values, titles, calm data ink. |
| `muted` | `#ADA39D` | Labels, units, secondary values. |
| `dim` | `#766D69` | Tertiary: timestamps, kernel string, struck prices. |
| `moon` | `#9FB4FF` | Second data series only: GPU history line, upload. |
| `warn` | `#FFB547` | Warm: 60 to 85 % load, 70 °C+, updates waiting, stalled fan. |
| `ok` | `#7FDCA8` | Free, charged. |
| `glass` | `rgba(13,11,15,0.76)` | Every panel and pill. Slightly plum, not neutral black. |
| `stroke` | `rgba(255,240,228,0.09)` | 1px panel border. Neutral, not red. |
| `cell` | `rgba(255,240,228,0.09)` | Unlit meter cells and gauge tracks. |

Status ramp (the same everywhere): **cream → amber → crimson**.

| Metric | Amber at | Crimson at |
|---|---|---|
| CPU / GPU load | 60 % | 85 % |
| CPU / GPU temperature | 70 °C | 88 °C |
| RAM | 70 % | 88 % |
| Battery (inverted) | 40 % | 20 % |
| Meter cells | cells past 62 % of the scale | cells past 86 % |

A card gets a crimson outline only for a real alarm (thermal limit, battery under 20 %).

Optional: **adaptive accent**. Every wallpaper carries its own accent colour in `wallpapers/manifest.js`. The mock's "Match wallpaper" switch shows what that looks like. Default is fixed crimson, because the dock icon theme and COSMIC accent are crimson.

## Typography

| Role | Font | Size / weight | Where |
|---|---|---|---|
| Clock | **Doto** (dot-matrix) | 72px / 900 | Right panel clock only |
| Numbers, titles | **Oxanium** | 38px gauge, 26px battery, 19px hero title and net speed, 17px percentages, 16px bar clock / 600 | Anything you read first |
| Names | **Inter** | 13.5px / 500 | Game titles, track name, disk names |
| Labels, data | **JetBrainsMono Nerd Font** | 11px caps +0.17em (section labels), 11 to 12.5px (values), tabular numbers | Everything else |
| Kanji flourish | DotGothic16 | 14px | Weekday under the clock |

Rules: nothing under 10px. Titles are proportional (Inter), numbers are tabular (mono or Oxanium). One Oxanium number per card is the thing you read first.

Inter and JetBrainsMono Nerd Font were already on the laptop at the time of the design; install them on a fresh machine. Doto, Oxanium and DotGothic16 are free on Google Fonts: `config/install.sh --fonts` downloads them, or drop the TTFs in `~/.local/share/fonts` and run `fc-cache -f`.

## Spacing and shape

- Base unit 2px; common steps 6, 8, 10, 12, 14, 16.
- Screen margins: 14px (bar), 16px (side columns), 12px (dock). 10px between cards.
- Radius: 21px bar pills, 18px cards, 13px hero art, 10px covers, 8px inner wells, 6px chips, 2px meter cells.
- Card padding 14×16. Section header row is 18px tall with 11px below it.

## Layout (1920×1080)

| Piece | Geometry |
|---|---|
| Top bar | y 10 to 52 (42px tall), three floating islands: left, centre (media, true centre), right. `exclusive: true`. |
| Game deck | x 16 to 388 (**372px, explicit**), y 64 to 1066. Three cards: Library, Free on Epic, Steam. Bottom layer, not exclusive. |
| Vitals | x 1532 to 1904 (372px), same height. Six cards: Clock, Core, Memory, Storage, Network, Power. Bottom layer. |
| Dock | Centred, 66px tall, 48px tiles. |
| Free wallpaper window | x 400 to 1520. Wallpapers keep their subject here. |

## Components

### Top bar
1. **Left island:** launcher (solid accent circle), numbered workspaces (active one is a wide accent pill, occupied ones get a dot), weather in its own pill.
2. **Centre island:** live EQ bars, track and artist, a 2px progress line, prev / pause / next.
3. **Right island:** tray, then three **micro-meters** (label, value, 3px fill; CPU, GPU, RAM), then network, volume, battery, and updates as an amber chip.
4. **Clock island:** date, time, power button at the far right edge.

Changes from today: power moved from beside the launcher to the far right; disk % dropped from the bar (it changes once a week, it lives in the panel); GPU added (it is what you actually watch in a game).

### Game deck (left)
1. **Library.** A hero card for the most recently played game: art, title, "Played 2 h ago · 86 h total", and a 46px Play button. While a game is running it flips to "NOW PLAYING · 1 h 12 m" with a live dot. Under it, a fixed 3-across shelf of covers with store badge, hours and last-played.
2. **Free on Epic.** One row per game: FREE chip, title, time left. A divider, then next week's titles dimmed with a SOON chip.
3. **Steam.** One card, three tabs (Deals / Top sellers / New) that rotate every 9 s with a progress hairline; click a tab to hold it (the mockup switches tabs on click but keeps rotating; holding is the intended behaviour). Rows are three columns: discount badge (solid crimson at 70 %+, tinted at 50 %+, neutral below), title, price with the old price struck above it.

### Vitals (right)
1. **Clock.** Dot-matrix time, weekday, date.
2. **Core.** Two 270° tachometers (CPU, GPU) with a tick ring and a red zone past 84 %. Under each: temperature chip, then clock speed / VRAM. A sleeping GPU shows `zZ`, "asleep · saving battery" and an empty track, so idle never looks broken. Then one 60 s history chart for both, fan chips, and the top two processes with mini bars.
3. **Memory.** 32-cell meter, used / total, top process, swap (amber only when swap is in use).
4. **Storage.** One 32-cell meter per disk, read / write rate in the header.
5. **Network.** Big down and up numbers, one mirrored chart (down above the line, up below in `moon`). The header masks the local address until hovered.
6. **Power.** 12 large battery cells, percentage, status, uptime, kernel and load in the footer.

Fans: fan 1 shows rpm or "idle". Fan 2 shows "idle" at rest, and an amber **"FAN 2 stalled"** chip when it reads 0 rpm while fan 1 is spinning. That is the design answer to the suspected dead fan.

### Dock
Same floating pill, darker (glass 76 % instead of 15 %) so it belongs to the set. System buttons (launcher, workspaces, app library) are plain glyphs, separated from pinned apps in tiles; a crimson bar marks running apps, wider for the focused one.

## Motion

Minimal and functional: values ease over 0.6 s, EQ bars loop, the clock colon and the live dot blink, the Steam tab hairline fills. No bouncing, no entrance animations.

## Wallpapers

20 original scenes in `wallpapers/`, 3840×2160, generated by code in `wallpapers/src` (edit a scene, then run `python3 wallpapers/src/build.py`). Each one evokes the mood of a title from the wish list without copying its characters or logos. They are composed with the subject toward the centre 1100px, quieter sides for the panels, a darker strip for the dock, and film grain.

See `README.md` for the full list and how to install them as the COSMIC slideshow.

## Build notes (the draft in `config/`)

These describe how the draft is built, including its compromises. They are not design goals. As of 30 Nov 2026 it has not been installed on the laptop.

| Piece | Host | How |
|---|---|---|
| Top bar | **Waybar**, restyled | Islands are groups. Micro-meter and track-progress fills are `p0`..`p100` classes that set `background-size`. The clock is two `clock` modules so date and time can be styled apart. |
| Game deck + Vitals | **Eww**, two windows (`:stacking "bottom"`, not exclusive) | Gauges are `circular-progress` over a static SVG tick ring; cell meters are a `for` loop of boxes; charts are `graph`; covers are CSS background images. Replaces the second Waybar and Conky. |
| Data | `dusk-sys.service` (Python, stdlib) | One sampler writes one JSON file every 2 s; the bar and the panel both read it. |
| Dock | COSMIC panel config | Not built. |

Panel height is now the target **1002px** (y 64 to 1066): the COSMIC dock was set to `exclusive_zone false`, so it no longer reserves the strip below.

Carried over from the old setup: systemd user units for startup, bottom layer for both side panels, never waking a suspended dGPU, COSMIC top panel stays off. The full list of differences is in `AGENTS.md`.

## Decisions log

| Date | Decision | Rationale |
|---|---|---|
| 2026-11-30 | Keep `#E1152C`, stop using it as the data colour | Keeps the identity and the dock match; frees red to mean "act". |
| 2026-11-30 | Cream / amber / crimson status ramp on every meter | One rule to learn; idle is calm, heat is obvious. |
| 2026-11-30 | Gauges for CPU and GPU, cells for capacity, charts only where history matters | Each data type gets the form that reads fastest. |
| 2026-11-30 | Side panels fixed at 372px, split into cards | Ends the 298 vs 413px drift; cards make groups physical. |
| 2026-11-30 | Three Steam lists become one tabbed card | Same data, a third of the visual noise. |
| 2026-11-30 | Add Oxanium (numbers) and Doto (clock) to Inter + JetBrainsMono | Hierarchy needs a display face; the dot-matrix clock carries the lofi note. |
| 2026-11-30 | Eww for both side panels | The layout needs a real widget toolkit. |
| 2026-11-30 | One sampler feeds both bar and panels | Numbers never disagree; one process instead of Conky plus per-module polling. |
| 2026-11-30 | Draft config only: panels 956px tall, stopping above the dock | The dock reserved that strip. Superseded: the dock no longer reserves space and the panels run the full 1002px. |
| 2026-11-30 | The mockup is the visual target; `config/` is an untrusted draft | Owner's call for setting up the machine. |
