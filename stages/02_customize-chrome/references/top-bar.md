# Top bar (Waybar)

Files: `config/waybar/config.jsonc` (layout, modules) and `config/waybar/style.css` (look). Live copies in `~/.config/waybar/`; reload with `systemctl --user restart waybar-top`.

## Layout in the file
- Bar: `height` 42, `margin-top` 10, side margins 14, `spacing` 8, `exclusive: true`.
- Three islands plus power: `modules-left` = `group/home` (launcher, workspaces) and `custom/weather`; `modules-center` = `group/media` (equaliser, now playing, prev, play/pause, next); `modules-right` = `group/status` and `group/time` (the power button only; the bar has no clock, the clock lives in the right panel).
- `group/status` holds tray, bell, two dividers, the three micro-meters (`custom/cpu`, `custom/gpu`, `custom/ram`), network, `custom/net`, volume, battery, updates.

## Common edits
| Want | Do |
|---|---|
| Hide or reorder a module | edit the `modules` list of its group; each name must still be defined below |
| Add a module | define it in the file, add it to a group, style `#custom-<name>` in `style.css` |
| Change a click action | `on-click` / `on-click-right` of that module (launcher opens `cosmic-app-library`; power runs `cosmic-osd shutdown`) |
| Meter data | `custom/cpu|gpu|ram|net` call `~/.config/dusk/scripts/bar.sh <name>`, which reads the sampler's JSON; change values in `sys.py`, not in the bar |
| Colours | tokens at the top of `style.css` (`@define-color`), mirrored in [DESIGN.md](../../../DESIGN.md) Color; change both or neither |
| Meter fill | classes `p0`..`p100` set `background-size`; do not rename them |

## Gotchas
- Icons are literal Nerd Font glyphs. Edit with a tool that keeps them and check `git diff` shows no `?` or empty strings where a glyph was.
- Waybar here is a newer build than the test rig's; a module that renders in `config/test/run.sh` can still differ on the laptop.
- Workspaces: COSMIC's are dynamic and Waybar's `ext/workspaces` only lists existing ones. Four numbered workspaces are not available; see the difference list in [AGENTS.md](../../../AGENTS.md#where-the-config-still-differs-from-the-mockup).
- The bell is static (COSMIC has no notification-count CLI). Do not fake a count.
- Do not add an exclusive layer to the left or right edge: the panels sit there.

## Check
`systemctl --user is-active waybar-top` says active, `journalctl --user -u waybar-top -e` shows no new errors, and the screenshot matches the bar in `desktop-mockup.html?clean&still&load=idle`.
