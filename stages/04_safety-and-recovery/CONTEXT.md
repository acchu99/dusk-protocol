# 04_safety-and-recovery - validate, troubleshoot, roll back

One job: after any change, prove the machine is healthy, find the cause if it is not, and put things back from a snapshot when the fix is not quick. The snapshot half of this gate is `../../_shared/backup.md`, which stages 01 to 03 run first.

## Inputs
- Working (this run): `../01_install-and-theme/output/install-record.md`, `../02_customize-chrome/output/change-record.md` or `../03_wallpapers/output/wallpaper-record.md` (the record of the change being checked)
- Reference (every run): `../../_shared/safety-rules.md`
- Reference (every run): `../../_shared/backup.md`
- Reference (on failure): `references/troubleshooting.md`
- Reference (on rollback): `references/rollback.md`

Do NOT load: design files, wallpaper sources, other stages' references. Recovery is not the time to redesign.

## Process
1. If no change record exists, stop and ask what changed. Never validate or restore blind.
2. Run `bash _tools/verify-install.sh --out stages/04_safety-and-recovery/output/check.md` and read every `FAIL` and `WARN`.
3. On `fail:`, look the first FAIL up in `references/troubleshooting.md`. Try one fix, rerun step 2. After two failed fixes, or if the owner prefers, roll back.
4. Roll back with `references/rollback.md`: dry runs first, smallest scope that works (one file, then the install, then the whole snapshot). Never roll back while a game is running.
5. Write `output/recovery-log.md` from `../../_templates/change-record.md`: symptom, cause if known, what was tried, snapshot used, final state.

## Outputs
- `check.md` -> `output/`
- `recovery-log.md` -> `output/` (only if step 3 or 4 happened)

## Check
After a fix, `verify-install.sh` exits 0 and `check.md` starts with `pass`. After a rollback, a person confirms that `systemctl --user is-enabled` and `is-active` for `waybar-top`, `waybar-left` and `conky` match the snapshot's `units.txt`, and that the bar and panels look like the machine did before.
