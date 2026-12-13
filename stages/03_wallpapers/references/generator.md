# Generator: edit or add a wallpaper scene

Source in `wallpapers/src/`: `kit.js` (a small Canvas 2D toolkit), `scenes/NN-name.js` (one file per wallpaper), `render.html` and `render.sh` (headless Chrome renderer), `build.py` (renders, makes thumbnails, writes `manifest.js`).

## Needs
Chrome or Chromium (`render.sh` looks for it; set `CHROME=/path` to override) and Pillow (`python-pillow` on Arch). `render.sh` converts with `sips` or ImageMagick when present, else leaves a PNG.

## Edit a scene
1. Open `wallpapers/src/scenes/<id>.js`. Each file is `WP.register('<id>', { title, mood, accent, seed, draw(K) { ... } })`. Change colours and shapes in `draw`; `K` is the kit from `kit.js`.
2. Render only that scene: `python3 wallpapers/src/build.py <id>` (3840×2160). `WP_SIZE=1920x1080` gives native-size files. Plain `python3 wallpapers/src/build.py` re-renders whatever is stale.
3. `build.py` rewrites `wallpapers/<id>.jpg`, `wallpapers/thumbs/<id>.jpg` and `wallpapers/manifest.js`. Review that diff: only the scenes you meant should change.

## Add a scene
1. Copy the nearest existing scene to `wallpapers/src/scenes/NN-new-name.js`; the file name is the id, numbered in order.
2. Change the id in `WP.register`, and `title`, `mood`, `accent` (the build script reads those three with a regex, so keep them as single-line `key: 'value'` strings).
3. Build as above. Add a row to the table in `README.md` by hand; it is not generated.

## Composition rules (from [DESIGN.md](../../../DESIGN.md#wallpapers))
Subject toward the centre 1100px, quiet sides for the panels, a darker strip along the bottom for the dock, film grain on top. Original scenes only: each takes a mood from a title without copying its characters or logos.

## Gotchas
- `render.sh` swallows Chrome's output; if a render looks wrong, open `wallpapers/src/render.html?scene=<id>&w=1920&h=1080` in a browser and read the console.
- A stale check compares file times, so touching `kit.js` re-renders every scene (20 renders at 4K takes a while).
- Generated images are large; commit them only if the owner asked for the repo to carry them.

## Check
`python3 wallpapers/src/build.py` exits 0, `manifest.js` lists the expected number of scenes, and the scene viewed at `desktop-mockup.html?clean&wp=<id>` keeps its subject clear of both panels.
