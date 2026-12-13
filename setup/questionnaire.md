# Setup questionnaire: the facts about the machine, asked once

Ask the owner (or read them from the machine where you can), then write the answers into `stages/01_install-and-theme/output/machine-profile.md` from [the template](../_templates/machine-profile.md). Later runs read that file and do not ask again.

1. Is this the target laptop, running COSMIC on Wayland? If not, which half of the work (repo edits, test rig) can still be done here?
2. Display: resolution, refresh rate, one screen or several? The panel geometry assumes a single 1920×1080 screen (`:monitor 0` in `eww.yuck`).
3. Discrete GPU: vendor, PCI address, and how it is queried? The sampler only supports one vendor's query tool; another vendor needs code changes in `config/dusk/scripts/sys.py`.
4. Which disks should the Storage card show, and where are they mounted? Which hwmon names carry CPU temperature and fan speed?
5. Where are the Steam and Heroic libraries, and which store country should the deals use?
6. Wallpapers: which folder does the slideshow use today, how often does it rotate, and should the 20 Dusk wallpapers be added to the existing set or replace it?
7. Which things may you install without asking again (packages, the three display fonts), and which need a yes each time?
8. What is already on the machine from an earlier setup: `waybar-top.service`, `waybar-left.service`, `conky.service`, a custom dock, an icon theme?
