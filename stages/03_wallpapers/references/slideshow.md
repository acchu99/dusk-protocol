# Slideshow: get the wallpapers onto COSMIC

The installer does not copy wallpapers ([AGENTS.md](../../../AGENTS.md#where-the-config-still-differs-from-the-mockup), last row).

## Copy the files
From the repo root, once the owner has chosen add or replace:

```bash
mkdir -p ~/Pictures/wallpapers/dusk && cp wallpapers/*.jpg ~/Pictures/wallpapers/dusk/
```

- **Add to the existing set:** copy into the folder the slideshow already uses (it is in the machine profile) instead of `dusk/`.
- **Replace the set:** point the slideshow at `dusk/` and leave the old folder alone. Do not delete the old images; deleting needs its own yes.
- `wallpapers/thumbs/` and `manifest.js` are for the mockup. Do not copy them.
- Files are 3840×2160, which is fine on a 1920×1080 screen.

## Point COSMIC at the folder
Settings, Desktop, Wallpaper: choose the folder, set the slideshow on and the rotation interval. The current setup rotates every 20 minutes (1200 s). The setting is stored under `~/.config/cosmic/com.system76.CosmicBackground/v1/`; the key `all` holds the choice. Use the settings UI. If you must edit the file, read the existing one and mirror its syntax exactly; do not invent fields. A snapshot comes first.

## Why order and content matter
Each wallpaper keeps its subject in the middle 1100px (the free window between the panels, x 400 to 1520), has quieter edges behind the two side panels and a darker strip behind the dock. A third-party image dropped into the folder will fight the panels; warn the owner rather than refuse.

## Preview without installing
`desktop-mockup.html?wp=07-wolf-moon` (any id from `wallpapers/manifest.js`; the default is `07-wolf-moon`) shows a wallpaper under the panels. Add `&clean` for the bare desktop and `&acc=match` for the wallpaper's own accent.

## Undo
Put the previous folder and interval back in the settings UI. If the file was edited by hand, restore it from the snapshot ([rollback.md](../../04_safety-and-recovery/references/rollback.md)). Copied images can stay; they do nothing outside the chosen folder.
