# Safety rules: what an agent must never do on the machine

A working digest for agents. The owner's original wording is in [AGENTS.md](../AGENTS.md#safety-rules); if the two ever differ, AGENTS.md wins and this file gets fixed.

## Before touching the machine
1. Confirm you are on the target laptop. Repo-side edits and the test rig work anywhere; host steps (systemd, `~/.config`, COSMIC settings) only on the laptop. If you are elsewhere, do the repo half and say what is left.
2. Snapshot first: [backup.md](backup.md). The first snapshot of a machine is labelled `pristine` and is never deleted.
3. Read the live config before editing it. It may have changed since the design was written.
4. Ask the owner before installing packages, replacing the dock with another program, removing files, or choosing between adding to and replacing the existing wallpaper set.

## Never
- Restart services or the session while a game is running (`pgrep -f 'SteamLaunch AppId='` finds one).
- Wake a suspended discrete GPU: do not call its query tool unless `runtime_status` is not `suspended`. The check lives in `config/dusk/scripts/sys.py`; read the file, never poll the card yourself.
- Re-enable the COSMIC top panel. `~/.config/cosmic/com.system76.CosmicPanel/v1/entries` stays `["Dock"]`; Waybar is the top bar.
- Make the side panels exclusive or put them above the bottom layer: fullscreen games must cover them.
- Re-run `config/install.sh` to deploy an edit. A second run backs up the new files as if they were the old ones and breaks rollback. Deploy single files instead ([repo-map.md](repo-map.md)).
- Copy numbers from the mockup into config: hours played, track names, process lists and the in-game readings are invented. Read them from the machine.
- Edit glyph-bearing files (`config/waybar/*`, `config/dusk/eww/eww.yuck`) with a tool that rewrites unknown characters. Icons are literal Nerd Font glyphs; check `git diff` afterwards.

## Always
- Everything must still work after a reboot (systemd user units) and after a wallpaper change. Panels stay translucent.
- If the mockup cannot be matched on COSMIC, say what and why and propose the closest option. Do not silently drop it.
- Visual choices follow [DESIGN.md](../DESIGN.md). Do not deviate without the owner's approval.
