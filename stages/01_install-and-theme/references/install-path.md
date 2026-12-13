# Install path: COSMIC session to running panels

Run from the repo root on the laptop. Each block is one step; stop at the first surprise.

## 1. Is this a COSMIC session?

```bash
echo "$XDG_CURRENT_DESKTOP $XDG_SESSION_TYPE"
```

Expect COSMIC and `wayland`. The repo does not cover installing COSMIC itself. If the session is something else, do not install a desktop environment: tell the owner. If they ask for it, discover the package names instead of guessing (`pacman -Sg | grep -i cosmic`, `pacman -Ss cosmic-session`), get approval for the exact list, install, then log out and pick the COSMIC session in the display manager. COSMIC's own settings stay in `cosmic-settings`; this repo only reads or sets a few keys ([cosmic-theme.md](cosmic-theme.md)).

## 2. Packages and fonts

```bash
config/install.sh --check
```

It reports missing `waybar eww python3 jq curl` (blocking) and `playerctl checkupdates xdg-open` (optional), and missing fonts. Installing anything needs the owner's yes. The installer's own suggestion is `sudo pacman -S --needed waybar eww python jq curl playerctl pacman-contrib`; `eww` may only exist in the AUR.

## 3. Things the installer does not do

Read [AGENTS.md "Fresh install or a different machine"](../../../AGENTS.md#fresh-install-or-a-different-machine). Four consequences:

- `waybar-top.service` must already exist. If it does not, create it from the unit text in that section, then `systemctl --user daemon-reload` and `systemctl --user enable --now waybar-top.service`.
- `config/dusk/dusk.json` holds values for one other machine. Edit every value for this one (disk paths, hwmon names, GPU address, store country) in `~/.config/dusk/dusk.json` after the install; the installer keeps an existing file and writes new defaults to `dusk.json.new`.
- Another GPU vendor needs code changes in `sys.py`, and a second screen needs the `:monitor` values in `eww.yuck` revisited.
- Wallpapers, the dock and COSMIC settings are separate stages: [03](../../03_wallpapers/CONTEXT.md), [02](../../02_customize-chrome/CONTEXT.md), [cosmic-theme.md](cosmic-theme.md).

## 4. Dry run, then install

```bash
config/install.sh --dry-run
```

Show the owner the plan. Then, with approval:

```bash
config/install.sh --fonts
```

Leave `--fonts` off if the three display fonts are already present. Run the installer once: a second run makes a second backup that already holds the new files, and `uninstall.sh` would restore from it. If a rerun is unavoidable, note the first `backup-*` folder in the record.

The installer disables `waybar-left` and `conky`, starts `dusk-sys` and `dusk-panels`, and restarts `waybar-top`. Do this while no game is running.

## 5. Look

Panels and bar should appear within a few seconds. If not: [troubleshooting.md](../../04_safety-and-recovery/references/troubleshooting.md). To see the alert states without stressing the machine: `systemctl --user stop dusk-sys`, `python3 ~/.config/dusk/scripts/sys.py --demo red` (or `game`, `idle`), Ctrl-C, `systemctl --user start dusk-sys`.
