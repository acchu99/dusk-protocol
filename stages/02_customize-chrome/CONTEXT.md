# 02_customize-chrome - change the dock, bar or panels safely

One job: make one named change to the dock, top bar, left game deck, right vitals panel, icon theme or layout, prove it, and record it.

## Inputs
- Working (this run): `../01_install-and-theme/output/machine-profile.md`
- Reference (every run): `../../_shared/safety-rules.md`
- Reference (every run): `../../_shared/repo-map.md`
- Reference (every run): `../../_shared/backup.md`
- Reference (the piece you change): `references/dock.md`, `references/top-bar.md` or `references/side-panels.md`
- Reference (visual changes only): `../../DESIGN.md` (Color, Layout, Components)

Do NOT load: the other two piece references, `AGENTS.md` in full, `wallpapers/`, stage 03 and 04 references. Where `desktop-mockup.html` and `DESIGN.md` disagree on looks, the mockup wins.

## Process
1. If the machine profile is missing, stop and run stage 01. Name the single change in one sentence in a copy of `../../_templates/change-record.md`.
2. Take a snapshot as in `backup.md`.
3. Edit the repo copy under `config/` (or build the icon theme) as the piece reference says. One change per run.
4. If Docker is available, run `config/test/run.sh <name> <idle|game|red> <wallpaper-id>` and look at `config/test/out/<name>.png`. Copy the screenshot into `output/`.
5. Deploy only the edited file(s) and reload, as in `repo-map.md`. Never re-run `config/install.sh`.
6. Run `bash _tools/verify-install.sh --out stages/02_customize-chrome/output/check.md`.
7. If behaviour or a known difference changed, update the difference list or weak spots in `AGENTS.md` (the rule in `CLAUDE.md`). Fill in the change record.

## Outputs
- `change-record.md` -> `output/`
- `check.md` -> `output/`
- screenshot of the result -> `output/`

## Check
A person (the owner, or you with the owner's go-ahead) looks at the screenshot against the mockup state it should match; `check.md` must already start with `pass`. If either fails, undo with the snapshot (stage 04) instead of adding another change.
