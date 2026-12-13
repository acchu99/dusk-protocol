# 03_wallpapers - install, rotate or re-render wallpapers

One job: get the Dusk wallpapers onto the machine as a COSMIC slideshow, or change a scene in the generator and re-render it.

## Inputs
- Working (this run): `../01_install-and-theme/output/machine-profile.md`
- Reference (every run): `../../_shared/safety-rules.md`
- Reference (every run): `../../_shared/backup.md`
- Reference (slideshow work): `references/slideshow.md`
- Reference (generator work): `references/generator.md`
- Example (optional): `../../wallpapers/manifest.js` (id, title, mood, accent of each scene)

Do NOT load: `wallpapers/*.jpg` (4K images; read the manifest or thumbnails instead), the mockup, other stages' references.

## Process
1. If the machine profile is missing, stop and run stage 01. Ask the owner: add the 20 wallpapers to the existing slideshow folder, or replace the set? Record the answer. Never decide this alone.
2. Take a snapshot as in `backup.md`; for a slideshow change it covers the COSMIC background settings.
3. Slideshow work: follow `references/slideshow.md`. Generator work: follow `references/generator.md`. One kind per run.
4. Write `output/wallpaper-record.md` from `../../_templates/change-record.md`, adding the folder listing before and after.
5. Write `output/check.md`: first line `pass` or `fail: <why>`, from the Check below.

## Outputs
- `wallpaper-record.md` -> `output/`
- `check.md` -> `output/`

## Check
A person looks at the live desktop: the slideshow folder shows the expected files, the wallpaper changes after a rotation (or a manual advance), and the panels and dock do not hide a wallpaper's subject. For generator work, `python3 wallpapers/src/build.py` exits 0 and `git status` lists only the scene, its jpg and thumb, `manifest.js` and any README table row you added.
