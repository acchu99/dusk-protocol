# Dusk Protocol agent workspace: set up, customize, recover

An ICM workspace for any coding agent that has to install, change or repair this desktop on the target laptop. What leaves it: a machine that matches `desktop-mockup.html`, plus a plain-file record of every change and the way back.

The repo already has product docs; read them first and do not duplicate them:
[AGENTS.md](AGENTS.md) (setup brief, safety rules, known differences) and [CLAUDE.md](CLAUDE.md) (repo layout, design rules). The mockup wins over `config/` on looks, and `config/` is an untrusted draft.

**Deliberate deviation from ICM invariant 2.** Root `AGENTS.md` and `CLAUDE.md` are product docs and stay untouched, so this file is the workspace entry instead. A tool that looks for `AGENTS.md` lands on the product brief; its first step should be to open this file. Invariant 3 bends too: stage 04 is a gate, not the last step. Its snapshot half (`_shared/backup.md`) runs before 01 to 03; its validate, troubleshoot and rollback half runs after any of them.

## Where things live

| Folder | What it holds |
|---|---|
| `stages/` | four stage contracts, each with `references/` and `output/` |
| `_shared/` | factory: [safety-rules.md](_shared/safety-rules.md), [repo-map.md](_shared/repo-map.md), [backup.md](_shared/backup.md) |
| `_templates/` | blank starters: a machine profile and a change record |
| `_tools/` | `snapshot.sh`, `verify-install.sh`, `links.py` |
| `setup/` | [questionnaire.md](setup/questionnaire.md): the per-machine facts to collect once |

## Route by task

| If the task is | Go to | Then stop at |
|---|---|---|
| install the desktop pieces or theme COSMIC on a machine | [01_install-and-theme](stages/01_install-and-theme/CONTEXT.md) | `verify-install.sh` says pass |
| change the dock, top bar, side panels, icons or layout | [02_customize-chrome](stages/02_customize-chrome/CONTEXT.md) | the owner sees the screenshot |
| add, swap or re-render wallpapers, or set the slideshow | [03_wallpapers](stages/03_wallpapers/CONTEXT.md) | the owner sees the rotation |
| something broke, validate a change, or go back | [04_safety-and-recovery](stages/04_safety-and-recovery/CONTEXT.md) | state matches the snapshot or the check passes |
| asked for status | scan `stages/*/output/` and any `check.md` | report what exists |
| machine facts are unknown | [questionnaire](setup/questionnaire.md) | answers in `stages/01_install-and-theme/output/machine-profile.md` |

Each stage's `CONTEXT.md` holds its inputs, process, outputs and check. Load that, its listed references and nothing else.

## The one rule

Snapshot before any change on the machine, and stop at a failed check: fix it or roll back, never stack a second change on top.

## Notes

- Files under `stages/*/output/` describe one specific machine. Keep them local; do not commit them.
- Repo edits (`config/`, `wallpapers/src/`) follow `CLAUDE.md`, including updating the difference list in `AGENTS.md` when behaviour changes.
- Status is whatever exists: a stage is done when its `output/` holds a record and a `check.md` that starts with `pass`. A `.gitkeep` does not count.
