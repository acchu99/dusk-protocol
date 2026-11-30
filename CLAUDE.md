# CatchyOS desktop

Design work for the CachyOS + COSMIC gaming laptop (Waybar top bar, left game panel, right system panel, dock, wallpapers). This repo holds the design, the wallpaper source and draft configs. As of 30 Nov 2026 nothing from it has been installed on the laptop.

## Setting up the laptop
Read `AGENTS.md` first: the mockup is the visual target, `config/` is an untrusted draft, and it lists every known difference.

## Design System
Always read DESIGN.md before making any visual or UI decisions.
All font choices, colors, spacing, and aesthetic direction are defined there.
Do not deviate without explicit user approval.
Where `desktop-mockup.html` and DESIGN.md disagree on looks, the mockup wins.
In QA mode, flag any code that doesn't match DESIGN.md.

## Layout
- `desktop-mockup.html` is the interactive 1920×1080 mock (add `?clean` for the bare desktop).
- `wallpapers/src` holds the wallpaper generator: `kit.js` (toolkit), `scenes/*.js` (one file per wallpaper), `build.py` (renders 4K JPGs, thumbnails and `manifest.js`).
- `reference/` holds screenshots of the desktop before the redesign. It is third-party material (see `NOTICE.md`).
- `config/` holds the draft configs (Waybar bar, Eww panels in `config/dusk/eww`, scripts in `config/dusk/scripts`, systemd units, `install.sh`, `uninstall.sh`). Read `config/README.md` for what has and has not been tested. Icons in these files are literal Nerd Font glyphs; edit with care. After any config change, run `config/test/run.sh` (Docker: headless sway + Waybar + Eww) and look at the screenshot before calling it done.

## Constraints carried over from the laptop
- Side panels stay on the bottom layer and non-exclusive, so fullscreen games cover them.
- Never wake a suspended dGPU (the check lives in `config/dusk/scripts/sys.py`).
- The COSMIC top panel stays disabled; panels start from systemd user units.

## Keeping docs current
When a config or the mockup changes, update the difference list and weak spots in `AGENTS.md`.
