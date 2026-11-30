# Dusk Protocol: CachyOS desktop redesign

A lofi-futurist redesign of the desktop chrome on the CachyOS + COSMIC gaming laptop, plus 20 matching wallpapers.
The design is in the interactive mockup. `config/` holds draft configs that build it. As of 30 Nov 2026 neither has been installed on the laptop.

## Start here

**Setting up the laptop, or handing this to another agent? Read `AGENTS.md` first.** The mockup is the target; the configs are an untrusted draft.

1. Open **`desktop-mockup.html`** in a browser. It is the whole desktop at 1920×1080, live:
   - **View**: Proposed / Current (the real screenshot from 30 Nov, for before and after).
   - **Load**: Idle / In game / Redline. Shows how every meter and alert behaves.
   - **Accent**: Crimson (default) or matched to the wallpaper.
   - **Wallpaper**: arrows, the thumbnail strip, or the left / right keys.
   - **Fullscreen 1:1**, or add `?clean` to the URL for the bare desktop.
2. Read **`DESIGN.md`** for the tokens, type sizes, layout numbers, state thresholds and build notes.
3. Flip through **`previews/`** if you just want pictures.

The mockup loads its fonts (Doto, Oxanium, Inter, JetBrains Mono, DotGothic16) from Google Fonts, so it needs internet to look right.

## What's in the folder

| Path | What it is |
|---|---|
| `AGENTS.md` | Setup brief: what to trust, safety rules, how the draft configs differ from the mockup, fresh-install steps |
| `desktop-mockup.html` | Interactive mock of the top bar, game deck, vitals panel and dock. **The visual target** |
| `DESIGN.md` | The design system: tokens, type, layout, behaviour |
| `config/` | Draft configs: Waybar top bar, Eww panels, scripts, systemd units, `install.sh`, `uninstall.sh` |
| `config/test/` | Docker rig that renders the configs in a throwaway desktop |
| `previews/` | `00` before/after, `01`–`05` mockup states, `06`–`08` the draft configs running, wallpaper contact sheet |
| `wallpapers/*.jpg` | 20 wallpapers, 3840×2160 |
| `wallpapers/thumbs/`, `wallpapers/manifest.js` | Thumbnails and the list the mockup reads (title, mood, accent) |
| `wallpapers/src/` | The wallpaper generator: `kit.js`, one file per scene in `scenes/`, `build.py`, `render.sh` |
| `reference/` | Screenshots of the desktop before the redesign (used by the mockup's "Current" view) |
| `CLAUDE.md` | Notes for coding agents working in this repo |
| `LICENSE`, `NOTICE.md` | MIT license, and what it does not cover |

## Setting up a machine

The short version, run from `config/`:

```bash
./install.sh --check
```

```bash
./install.sh --dry-run
```

```bash
./install.sh --fonts
```

The configs are an untested draft tied to one laptop, so read these first:

- [`AGENTS.md`](AGENTS.md): safety rules, known weak spots, and [what a fresh install also needs](AGENTS.md#fresh-install-or-a-different-machine) (the installer does not set up everything).
- [`config/README.md`](config/README.md): what the installer changes, how to undo it, and what was tested.

## Wallpapers

All original scenes, drawn in code. Each one takes the mood of a title from the wish list without using its characters, logos or art. They are composed with the subject toward the middle, quieter edges behind the two side panels and a darker strip behind the dock, and a light film grain.

| File | Title | Mood of | Scene | Accent |
|---|---|---|---|---|
| `01-vigil.jpg` | Vigil | The Dark Knight Rises | night rain over a gothic city, one searchlight on the clouds | `#F0A03A` |
| `02-arc-core.jpg` | Arc Core | Iron Man | the workshop at 3am: one reactor humming blue on a gunmetal wall | `#3FD0FF` |
| `03-stormcaller.jpg` | Stormcaller | Thor | a hammer waits on the summit while the storm answers | `#5AA9FF` |
| `04-frostfjord.jpg` | Frostfjord | God of War | a father and son row a silent fjord while something vast sleeps in the mist | `#5CC8E0` |
| `05-eagle-dawn.jpg` | Eagle Dawn | Assassin's Creed | first light over a city of domes: one eagle, one empty perch | `#E9A23B` |
| `06-ashlands.jpg` | Ashlands | Shadow of Mordor | a burning mountain, a black spire, and one cold wraith-light on the plain | `#FF6A2B` |
| `07-wolf-moon.jpg` | Wolf Moon | The Witcher | a lone hunter's night: pale moon, two blades, crows | `#E1152C` |
| `08-beyond-the-walls.jpg` | Beyond the Walls | Attack on Titan | a town asleep under a wall too tall to be kind, and birds that leave anyway | `#F6A945` |
| `09-twilight-comet.jpg` | Twilight Comet | Your Name | kataware-doki: a comet splitting over a crater lake town | `#FF7A90` |
| `10-sunbreak.jpg` | Sunbreak | Weathering With You | one hole in the rain clouds, gold light on a rooftop shrine | `#FFD166` |
| `11-the-door.jpg` | The Door | Suzume | a lone door ajar in a drowned ruin, another sky waiting behind it | `#FFC470` |
| `12-seaside-crossing.jpg` | Seaside Crossing | Rascal Does Not Dream | a coast-road level crossing at dusk, one red lamp blinking at the sea | `#FF8FA3` |
| `13-higanbana.jpg` | Higanbana | Tokyo Ghoul | a monochrome city under a veiled moon, and a field of red spider lilies | `#E5283C` |
| `14-sawtooth-sun.jpg` | Sawtooth Sun | Chainsaw Man | a saw-blade sun grinding down behind a grimy city, chains in the foreground | `#FF6A1F` |
| `15-wisteria-night.jpg` | Wisteria Night | Demon Slayer | a moonlit mountain stair under wisteria, lanterns holding the dark back | `#B58CFF` |
| `16-hollow-sky.jpg` | Hollow Sky | Jujutsu Kaisen | red and blue spiral into a violet singularity over a night city | `#A66BFF` |
| `17-divergence.jpg` | Divergence | Steins;Gate | a back-room lab after midnight: eight nixie tubes holding one number | `#FF8A3D` |
| `18-abduction-hour.jpg` | Abduction Hour | Dandadan | a sleepy suburb, sagging wires, and a saucer with its beam on the street | `#3FE0A8` |
| `19-after-school.jpg` | After School | Horimiya | an empty classroom at golden hour, the last light lying across the floor | `#FF9668` |
| `20-last-page.jpg` | Last Page | Death Note | one cold shaft from a lancet window, a red apple on a blank page, black feathers falling | `#E5354A` |

### Put them on the laptop

The installer does not copy wallpapers. From the repo root on the laptop:

```bash
mkdir -p ~/Pictures/wallpapers/dusk && cp wallpapers/*.jpg ~/Pictures/wallpapers/dusk/
```

Then pick that folder in COSMIC Settings → Desktop → Wallpaper and set it to rotate (the current setup rotates every 20 minutes). To mix them with the existing set, copy them into the folder that slideshow already uses.

### Change or re-render a wallpaper

Each scene is a short script in `wallpapers/src/scenes/`. Edit colours or shapes, then:

```bash
python3 wallpapers/src/build.py
```

That re-renders anything that changed at 3840×2160, and refreshes thumbnails and the manifest. Use `WP_SIZE=1920x1080` for native-size files. It needs Chrome or Chromium and Pillow (`chromium` and `python-pillow` on Arch).

## Status (30 Nov 2026)

- **Design:** done. `desktop-mockup.html` and `DESIGN.md`.
- **Wallpapers:** done. 20 files in `wallpapers/`.
- **Configs:** draft. Rendered in a Linux test container, never run on the laptop, and they differ from the mockup in places. The dock is not covered.
- **In the mockup only:** cover art and icons are stand-ins, and hours played, the track name and the In game / Redline numbers are invented to show the layout. The configs are written to read that data from the machine.

## License

MIT, see [`LICENSE`](LICENSE). Third-party material is not covered; see [`NOTICE.md`](NOTICE.md).
