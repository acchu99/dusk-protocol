#!/usr/bin/env python3
"""Render every scene to a wallpaper, make thumbnails, and write manifest.js.

    python3 build.py                 # all scenes, 3840x2160
    python3 build.py 07-wolf-moon    # just one
    WP_SIZE=1920x1080 python3 build.py

Needs Chrome/Chromium (see render.sh) and Pillow (pip install pillow).
"""
import json, os, re, subprocess, sys
from pathlib import Path
from PIL import Image

SRC = Path(__file__).resolve().parent
OUT = SRC.parent
W, H = (int(v) for v in os.environ.get("WP_SIZE", "3840x2160").split("x"))


def meta(js: Path):
    t = js.read_text()
    g = lambda k: (re.search(k + r":\s*(['\"])((?:\\.|(?!\1).)*)\1", t) or [None, None, ""])[2].replace("\\'", "'")
    return {"id": js.stem, "title": g("title"), "mood": g("mood"), "accent": g("accent") or "#E1152C"}


def main():
    only = set(sys.argv[1:])
    scenes = sorted((SRC / "scenes").glob("*.js"))
    (OUT / "thumbs").mkdir(exist_ok=True)
    kit_m = (SRC / "kit.js").stat().st_mtime
    manifest = []
    for js in scenes:
        m = meta(js)
        jpg = OUT / f"{m['id']}.jpg"
        stale = not jpg.exists() or jpg.stat().st_mtime < max(js.stat().st_mtime, kit_m)
        if (not only and stale) or m["id"] in only:
            subprocess.run([str(SRC / "render.sh"), m["id"], str(W), str(H), str(jpg)], check=True)
        if jpg.exists():
            th = OUT / "thumbs" / f"{m['id']}.jpg"
            if not th.exists() or th.stat().st_mtime < jpg.stat().st_mtime:
                Image.open(jpg).convert("RGB").resize((640, 360), Image.LANCZOS).save(th, quality=86)
            manifest.append(m)
    (OUT / "manifest.js").write_text("window.WALLS = " + json.dumps(manifest, indent=2, ensure_ascii=False) + ";\n")
    print(f"{len(manifest)} wallpapers in manifest")


if __name__ == "__main__":
    main()
