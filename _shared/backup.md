# Backup: take a snapshot before any change on the machine

Run from the repo root on the laptop, before the first change of every run:

```bash
bash _tools/snapshot.sh list
```

- If the list is empty, this is the first touch of the machine: `bash _tools/snapshot.sh create pristine`.
- Otherwise: `bash _tools/snapshot.sh create before-<short-change-name>`, for example `before-dock-size`.

The script prints the new folder. Put that path in the run's change record ([change-record.md](../_templates/change-record.md)).

## What a snapshot holds

`~/.local/share/dusk/snapshots/<time>[-label]/`

| Item | Meaning |
|---|---|
| `files/` | copies of `~/.config/waybar`, `conky`, `cosmic`, `dusk`, `systemd/user`, and the `Dusk-mono` icon theme's `index.theme`, laid out as under `$HOME` |
| `manifest.txt` | which of those existed (`present` / `absent`) |
| `units.txt` | enabled and active state of the five units that matter |
| `sha256.txt` | checksums of everything in `files/` |

It is read-only on the live configs and deletes nothing. Wallpaper image folders are not copied (large); a wallpaper run records the folder listing instead.

## Rules

- The `pristine` snapshot is never deleted or overwritten. It is the only copy of the machine before Dusk.
- Snapshots sit apart from the installer's `backup-*` folders on purpose, so `config/uninstall.sh` cannot pick one up by mistake. The installer's own backup still happens on its first run; keep the oldest.
- Before relying on a snapshot for rollback, check it: `(cd <snapshot>/files && sha256sum -c ../sha256.txt)` (`shasum -a 256 -c` where `sha256sum` is missing).
- Restore steps are in [rollback.md](../stages/04_safety-and-recovery/references/rollback.md).
