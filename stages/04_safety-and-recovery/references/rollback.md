# Rollback: smallest scope first

Never roll back while a game is running. Dry runs first, then the real thing. Say what you are about to do and which snapshot you are using. Snapshots are from [backup.md](../../../_shared/backup.md); `S` below means that snapshot's folder (`_tools/snapshot.sh list`).

## Before anything: check the snapshot

```bash
(cd "$S/files" && sha256sum -c ../sha256.txt)
```

Use `shasum -a 256 -c` if `sha256sum` is missing. Any mismatch: stop and use the `pristine` snapshot or the installer's oldest `backup-*` instead.

## A. Undo one edited file

```bash
cp -a "$S/files/.config/waybar/style.css" ~/.config/waybar/style.css
systemctl --user restart waybar-top
```

Same shape for any single file from the snapshot (`files/` mirrors `$HOME`). Reload as in [repo-map.md](../../../_shared/repo-map.md). If the file was absent in the snapshot (`absent` in `manifest.txt`), the undo is removing it: ask first.

## B. Undo the Dusk install

```bash
config/uninstall.sh --dry-run "<first backup-dir>"
```

Pass the **oldest** `~/.local/share/dusk/backup-*` folder, not the newest: after a second `install.sh` run the newest one holds the new files. Read the plan, then run it without `--dry-run`.

What it does: stops `dusk-panels` and `dusk-sys`, restores the old Waybar folder from that backup, re-enables `waybar-left` and `conky` if they were enabled, restarts `waybar-top`. What it leaves: `~/.config/dusk`, the two `dusk-*.service` files, any fonts, the icon theme, and anything under `~/.config/cosmic`. Removing those is deleting, so it needs the owner's yes:

```bash
rm -rf ~/.config/dusk ~/.config/systemd/user/dusk-sys.service ~/.config/systemd/user/dusk-panels.service
systemctl --user daemon-reload
```

## C. Put the whole snapshot back

For COSMIC settings or anything A and B did not cover. Stop what touches the files, then copy back directory by directory:

```bash
diff -r "$S/files/.config/waybar" ~/.config/waybar
systemctl --user stop dusk-panels dusk-sys
cp -a "$S/files/.config/waybar/." ~/.config/waybar/
cp -a "$S/files/.config/systemd/user/." ~/.config/systemd/user/
systemctl --user daemon-reload
```

Read the `diff` first and restore only what differs and should differ. Copying with `/.` merges: files added after the snapshot stay, which is usually what you want. For `~/.config/cosmic`, restore only the folders you changed (list them with `diff -rq`), through the same `cp -a`; COSMIC picks changes up live, so avoid doing this while a game or video is running.

Then put units back the way `"$S/units.txt"` records them (`enabled` / `active`), for example `systemctl --user enable --now waybar-left.service` for a unit it lists as enabled.

## D. Prove it

1. Compare each line of `"$S/units.txt"` with `systemctl --user is-enabled <unit>` and `is-active <unit>`.
2. Look at the desktop: the bar and panels are the ones from before the change.
3. After a reboot (when the owner agrees) the same state comes back. Write the result in `output/recovery-log.md`.

If this procedure itself fails, stop and report. Do not improvise deletions.
