# Side panels (Eww): left game deck, right vitals

Files in `config/dusk/eww/`: `eww.yuck` (structure), `eww.scss` (style, GTK3 CSS), `assets/`. Data from `config/dusk/scripts/`. Live copies in `~/.config/dusk/eww/` and `~/.config/dusk/scripts/`; Eww reloads on save, else `systemctl --user restart dusk-panels`.

## What is where
| Panel | Cards, top to bottom | Data from |
|---|---|---|
| `deck` (left) | Library (hero plus a 3-across shelf), Free on Epic, Steam (Deals / Top sellers / New tabs that rotate every 9 s) | `games.py`, `store.py epic`, `store.py steam`; tab state from `tick.sh` and `phase.sh` |
| `vitals` (right) | Clock, Core (CPU and GPU gauges, history, fans, top processes), Memory, Storage, Network, Power | `sys.py` through `read-sys.sh` |

Geometry is the `PANEL GEOMETRY` block at the bottom of `eww.yuck`: each window is 372px wide and 1002px tall at `y 12px` from the top anchor (so y 64 to 1066 on screen), anchored `top left` (deck) and `top right` (vitals), `:stacking "bottom"`, `:exclusive false`, `:monitor 0`.

## Common edits
| Want | Do |
|---|---|
| Fewer or more shelf covers, store rows | `shelf_size`, `store_rows` in `~/.config/dusk/dusk.json`, then `systemctl --user restart dusk-sys` |
| Which disks, hwmon names, GPU address, store country | `dusk.json`, same restart |
| Panel height or position | `PANEL GEOMETRY`; the dock must keep `exclusive_zone false` |
| Reorder or remove a card | move or delete its block in `eww.yuck`; keep the card widths at 372px and recheck the total height (the Power footer is the first thing to be cut off) |
| Colours and type | tokens at the top of `eww.scss`, mirrored in [DESIGN.md](../../../DESIGN.md); fonts Oxanium / Doto / Inter / JetBrainsMono Nerd Font |
| Hold a Steam tab while testing | `eww --config ~/.config/dusk/eww update pin=1` (`-1` returns to rotation) |
| Preview alert states | stop `dusk-sys`, `python3 ~/.config/dusk/scripts/sys.py --demo red`, Ctrl-C, start `dusk-sys` |

## Rules that must survive any edit
- Bottom layer and non-exclusive, so fullscreen games cover the panels.
- `sys.py` never queries a suspended discrete GPU. If you touch the GPU code, keep the `runtime_status` check first.
- Labels that must never show "…" carry `:show-truncated false`; names (titles, processes) keep `:limit-width`. Keep each as it is.
- Memory and disk cell thresholds are hard-coded in `eww.yuck`, not read from `dusk.json`; the colour ramp is in [DESIGN.md](../../../DESIGN.md#color) (cream, amber, crimson).
- Real data only. Hours, track names, process lists and store snapshots come from the machine, never from the mockup.

## Check
`eww --config ~/.config/dusk/eww active-windows` lists `deck` and `vitals`, `journalctl --user -u dusk-panels -u dusk-sys -e` shows no new errors, and the screenshot matches the mockup state (`?clean&still&load=idle|game|red`) apart from the known differences in `AGENTS.md`.
