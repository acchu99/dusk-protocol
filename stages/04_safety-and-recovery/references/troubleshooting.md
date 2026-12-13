# Troubleshooting: symptom, cause, next step

First look at the logs: `journalctl --user -u dusk-panels -u dusk-sys -u waybar-top -e`. Change one thing at a time and rerun `_tools/verify-install.sh`. The weak spots the owner already knows are listed in [AGENTS.md](../../../AGENTS.md#known-weak-spots-in-the-draft-check-these).

| Symptom | Likely cause | Next step |
|---|---|---|
| No top bar | `waybar-top.service` missing or failed | `systemctl --user status waybar-top`; if missing, create it from [AGENTS.md](../../../AGENTS.md#fresh-install-or-a-different-machine); check `config.jsonc` parses (an unclosed brace or a deleted module that a group still lists) |
| Two bars, or old left panel and Conky still showing | old units still active | `systemctl --user disable --now waybar-left conky` (only if you installed Dusk on purpose) |
| No side panels | `dusk-panels` failed, or `eww` is not where the unit points | `systemctl --user status dusk-panels`; `command -v eww`; the installed unit has the `@EWW@` path baked in, so re-render it after a package move |
| Panels say `NO DATA` or "dusk-sys.service is not running" | sampler down | `systemctl --user status dusk-sys`; look for a Python path error or a `sys.py` traceback; `ls -l $XDG_RUNTIME_DIR/dusk/sys.json` |
| Bar meters show `--` | `sys.json` older than 20 s | same as above; the bar and the panel read the same file |
| Panels cut off at the bottom, or stop short | height assumes a dock that reserves no space | confirm the dock has `exclusive_zone false` ([dock.md](../../02_customize-chrome/references/dock.md)); then `PANEL GEOMETRY` in `eww.yuck` |
| Panels draw over a fullscreen game | window not on the bottom layer or became exclusive | `:stacking "bottom"` and `:exclusive false` in both windows |
| GPU always shows asleep | the GPU query fails while the card is awake (known weak spot) | read `runtime_status` for the `gpu_pci` in `dusk.json`; never poll the card to test; fix `gpu_pci` first |
| Fan or CPU temperature missing | hwmon names in `dusk.json` do not match this machine | `ls /sys/class/hwmon/*/name`; set `coretemp_hwmon`, `fan_hwmon`; restart `dusk-sys` |
| Clock or titles show "…" | `:show-truncated false` lost in an edit | restore the attribute on that label; see [side-panels.md](../../02_customize-chrome/references/side-panels.md) |
| Squares instead of icons | Nerd Font missing, or an edit stripped the glyphs | `fc-list : family \| grep -i nerd`; `git diff` the file |
| Wrong fonts | display fonts missing | `fc-list`; `config/install.sh --fonts`, with approval |
| Covers, hours or "now playing" wrong | `games.py` assumptions about Steam and Heroic files | check `steam_root` and `heroic_config` in `dusk.json`; run `python3 ~/.config/dusk/scripts/games.py` and read the JSON |
| Epic or Steam lists empty | offline, or the store fetch failed | `store.py` keeps the last good answer; run `python3 ~/.config/dusk/scripts/store.py epic` |
| Dock icons unchanged | theme not selected, or the script skipped icons | rerun `make-mono-icons.sh`, read its `skipped` and `warning` lines, select `Dusk-mono` in settings |
| Nothing starts after reboot | units not enabled | `systemctl --user is-enabled dusk-sys dusk-panels waybar-top` |
| Wallpaper does not rotate | wrong folder or interval | recheck the settings from [slideshow.md](../../03_wallpapers/references/slideshow.md) |
| Docker rig fails | no Docker, image build offline, or edge packages drifted | `config/test/run.sh` rebuilds `dusk-rig` on first use; the Glycin sandbox line in its Eww output is container noise |

## When to stop troubleshooting
Two fixes that did not change the first FAIL, or any step that would restart services during a game: stop and roll back ([rollback.md](rollback.md)).
