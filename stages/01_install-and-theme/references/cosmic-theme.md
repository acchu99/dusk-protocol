# COSMIC theming for Dusk Protocol

Values come from [DESIGN.md](../../../DESIGN.md) (Color and Typography) and [AGENTS.md](../../../AGENTS.md#fresh-install-or-a-different-machine). Prefer `cosmic-settings`; edit COSMIC's config files only after a snapshot, and list the folder first rather than assuming a file name.

| Setting | Value | Where |
|---|---|---|
| Theme | dark | Settings, Desktop, Appearance |
| Accent | `#E1152C` (kept so the dock and COSMIC match the brand crimson) | same |
| UI font | Inter | Settings, Desktop, Appearance (fonts) |
| Monospace font | JetBrainsMono Nerd Font | same |
| Icon theme | `Dusk-mono` once built ([dock.md](../../02_customize-chrome/references/dock.md)) | Settings, Desktop, Appearance (icons) |
| Top panel | off: `~/.config/cosmic/com.system76.CosmicPanel/v1/entries` stays `["Dock"]` | do not edit by hand while COSMIC runs; use the settings UI |
| Dock | translucent, no reserved space (`exclusive_zone false`) so the 1002px panels fit beside it | [dock.md](../../02_customize-chrome/references/dock.md) |

## Fonts

Inter and JetBrainsMono Nerd Font are expected on the machine. Oxanium (numbers), Doto (the clock) and DotGothic16 (the weekday glyphs) are free on Google Fonts; `config/install.sh --fonts` puts them in `~/.local/share/fonts/dusk` and runs `fc-cache`. Check with `fc-list : family | grep -iE 'oxanium|doto|dotgothic|inter|jetbrainsmono'`.

## Optional: adaptive accent

The mockup can match the accent to the wallpaper (`?acc=match`, accents in `wallpapers/manifest.js`). The config does not do this; the default is fixed crimson. Do not add it without the owner asking.

## Check what changed

`verify-install.sh` reads the panel `entries` file. For the rest, compare `cosmic-settings` to the table by eye and write what you saw in the install record.
