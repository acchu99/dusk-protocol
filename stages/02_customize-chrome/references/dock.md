# Dock and icon theme

The dock is the COSMIC panel named "Dock". It is **not built from this repo**: its settings live in COSMIC's own config and are changed through `cosmic-settings` (Desktop, Dock). The repo covers only its icons.

## What the design expects ([DESIGN.md](../../../DESIGN.md#dock))
Centred floating pill, 66px tall, 48px tiles, 12px from the bottom, translucent and darker than the bar so it belongs to the set. System buttons are plain glyphs, pinned apps sit in tiles, a crimson bar marks running apps. The dock must **not reserve space** (`exclusive_zone false`), or the 1002px side panels are too tall.

The values already agreed with the owner are in [AGENTS.md](../../../AGENTS.md#where-the-config-still-differs-from-the-mockup) under "Operator-side dock changes". Read the live values first: list `~/.config/cosmic/` and open the dock's folder under it. Do not guess file names. Copy the snapshot before editing any of them; prefer the settings UI.

## Icon theme: `Dusk-mono`

```bash
config/dock/make-mono-icons.sh
```

- Needs the source theme `Tela-circle-red-gamer` in `~/.local/share/icons`. If it is missing the script stops with `source theme not found`; ask the owner before fetching a theme.
- Writes `~/.local/share/icons/Dusk-mono` (dark tile, faint border, light grey glyph). It refuses to overwrite a folder it did not make. It never edits the source theme and does not switch COSMIC to the new theme.
- Re-run after any change to the script. Look for `skipped (does not follow the template)` and `warning: leftover red` lines in its output; they name icons that did not convert.
- Switch: Settings, Desktop, Appearance, icons, `Dusk-mono`. To go back, select the previous theme there; the new folder can stay.
- Known unverified: CosmicLauncher's colours after recolouring ([AGENTS.md](../../../AGENTS.md#where-the-config-still-differs-from-the-mockup)). Look at that tile.

## Not controllable from here
The separator after the three system buttons and the crimson running-app bars are COSMIC-side. Say so to the owner rather than faking them.

## Check
Dock height, tile size, margin and `exclusive_zone` match the numbers above, the theme shows in the dock, and the side panels still reach y 1066 without overlapping it.
