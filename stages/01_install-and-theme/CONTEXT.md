# 01_install-and-theme - put Dusk on a COSMIC machine

One job: take a machine from "COSMIC session, nothing from Dusk" to "bar, panels, fonts and COSMIC theme installed, all units active, a way back recorded".

## Inputs
- Working (this run): `../../setup/questionnaire.md` (answer it; it is the only per-machine input)
- Reference (every run): `../../_shared/safety-rules.md`
- Reference (every run): `../../_shared/repo-map.md`
- Reference (every run): `../../_shared/backup.md`
- Reference (every run): `references/install-path.md`
- Reference (every run): `references/cosmic-theme.md`
- Example (optional): `../../_templates/machine-profile.md`

Do NOT load: `AGENTS.md` in full (follow the anchors the references name), `desktop-mockup.html`, `wallpapers/`, other stages' references.

## Process
1. If you are not on the target machine, stop host steps and say so. Otherwise answer the questionnaire and write `output/machine-profile.md` from the template.
2. Take the `pristine` snapshot as in `backup.md`.
3. Follow `references/install-path.md`: COSMIC session check, `install.sh --check`, owner approval for anything to install, `--dry-run`, then the real install.
4. Set `~/.config/dusk/dusk.json` to this machine's values, then follow `references/cosmic-theme.md` for accent, fonts and the top-panel setting.
5. Run `bash _tools/verify-install.sh --out stages/01_install-and-theme/output/check.md` and fix what it reports (stage 04 has the symptom table).
6. Write `output/install-record.md` from `../../_templates/change-record.md`.

## Outputs
- `machine-profile.md` -> `output/`
- `install-record.md` -> `output/`
- `check.md` -> `output/`

## Check
`_tools/verify-install.sh` exits 0 and `output/check.md` starts with `pass`. On `fail:`, go to stage 04; do not start stage 02.
