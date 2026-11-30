#!/usr/bin/env python3
"""Dusk Protocol game library: installed Steam + Heroic games as JSON for Eww.

Prints one JSON document:
  hero   the most recently played (or currently running) game
  shelf  the next few, most recent first
Covers are symlinked into ~/.cache/dusk/covers so Eww gets simple, stable paths.
Standard library only.
"""
import glob, json, os, re, time

HOME = os.path.expanduser("~")
CONF = os.path.join(os.environ.get("XDG_CONFIG_HOME", HOME + "/.config"), "dusk", "dusk.json")
CACHE = os.path.join(os.environ.get("XDG_CACHE_HOME", HOME + "/.cache"), "dusk", "covers")
FALLBACK = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "eww", "assets", "cover-fallback.svg")
SKIP = re.compile(r"Proton|Steam Linux Runtime|Steamworks|Steam Runtime", re.I)
TOKEN = re.compile(r'"((?:\\.|[^"\\])*)"|([{}])')
HZ = os.sysconf("SC_CLK_TCK") if hasattr(os, "sysconf") else 100


def conf():
    c = {"steam_root": "~/.local/share/Steam", "heroic_config": "~/.config/heroic", "shelf_size": 3}
    try:
        with open(CONF) as f:
            c.update(json.load(f))
    except Exception:
        pass
    return c


def vdf(path):
    """Minimal Valve KeyValues parser -> nested dicts (keys lower-cased)."""
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            toks = TOKEN.findall(f.read())
    except Exception:
        return {}
    root, stack, key = {}, [], None
    cur = root
    for s, brace in toks:
        if brace == "{":
            new = {}
            cur[(key or "").lower()] = new
            stack.append(cur)
            cur, key = new, None
        elif brace == "}":
            cur = stack.pop() if stack else root
            key = None
        elif key is None:
            key = s
        else:
            cur[key.lower()] = s.replace("\\\\", "\\")
            key = None
    return root


def dig(d, *keys):
    for k in keys:
        if not isinstance(d, dict):
            return {}
        d = d.get(k, {})
    return d


def first(*patterns):
    for p in patterns:
        hits = sorted(glob.glob(p, recursive=True))
        if hits:
            return hits[0]
    return ""


def link(src, name):
    """Symlink a cover into the cache under a safe name; returns the path Eww should use."""
    if not src:
        return ""
    os.makedirs(CACHE, exist_ok=True)
    dst = os.path.join(CACHE, name + os.path.splitext(src)[1].lower())
    try:
        if os.path.realpath(dst) != os.path.realpath(src):
            if os.path.lexists(dst):
                os.remove(dst)
            os.symlink(src, dst)
        return dst
    except Exception:
        return src if "'" not in src else ""


def steam_games(root):
    root = os.path.expanduser(root)
    libs = {root}
    folders = vdf(root + "/steamapps/libraryfolders.vdf").get("libraryfolders", {})
    for v in folders.values():
        if isinstance(v, dict) and v.get("path"):
            libs.add(v["path"])
    play = {}
    for lc in glob.glob(root + "/userdata/*/config/localconfig.vdf"):
        apps = dig(vdf(lc), "userlocalconfigstore", "software", "valve", "steam", "apps")
        for appid, a in apps.items():
            if isinstance(a, dict):
                p = play.setdefault(appid, [0, 0])
                p[0] = max(p[0], int(a.get("lastplayed", 0) or 0))
                p[1] = max(p[1], int(a.get("playtime", 0) or 0))
    lc_dir = root + "/appcache/librarycache"
    out = []
    for lib in libs:
        for mf in glob.glob(lib + "/steamapps/appmanifest_*.acf"):
            a = vdf(mf).get("appstate", {})
            appid, name = a.get("appid"), a.get("name", "")
            if not appid or SKIP.search(name):
                continue
            last, mins = play.get(appid, [0, 0])
            last = max(last, int(a.get("lastplayed", 0) or 0))
            d = f"{lc_dir}/{appid}"
            tall = first(f"{d}/library_600x900.jpg", f"{d}/**/library_600x900.jpg", f"{d}/**/library_capsule.jpg", f"{lc_dir}/{appid}_library_600x900.jpg")
            wide = first(f"{d}/library_hero.jpg", f"{d}/**/library_hero.jpg", f"{lc_dir}/{appid}_library_hero.jpg", f"{d}/header.jpg", f"{d}/**/header.jpg", f"{lc_dir}/{appid}_header.jpg")
            out.append({"key": "steam-" + appid, "title": name, "src": "STEAM", "last": last, "mins": mins,
                        "tall": tall or wide, "wide": wide or tall, "uri": f"steam://rungameid/{appid}", "appid": appid,
                        "dir": os.path.join(lib, "steamapps", "common", a.get("installdir", "\0"))})
    return out


def heroic_games(cfg):
    cfg = os.path.expanduser(cfg)
    try:
        with open(cfg + "/legendaryConfig/legendary/installed.json") as f:
            inst = json.load(f)
    except Exception:
        return []
    try:
        with open(cfg + "/store/timestamp.json") as f:
            stamps = json.load(f)
    except Exception:
        stamps = {}
    out = []
    for app, g in inst.items():
        if g.get("is_dlc"):
            continue
        st = stamps.get(app, {}) if isinstance(stamps.get(app), dict) else {}
        last = 0
        try:
            last = int(time.mktime(time.strptime(st.get("lastPlayed", "")[:19], "%Y-%m-%dT%H:%M:%S"))) - time.timezone
        except Exception:
            pass
        art = first(f"{cfg}/icons/{app}.jpg", f"{cfg}/icons/{app}.png", f"{cfg}/icons/{app}.*")
        out.append({"key": "heroic-" + re.sub(r"\W", "", app), "title": g.get("title", app), "src": "HEROIC", "last": last,
                    "mins": int(st.get("totalPlayed", 0) or 0), "tall": art, "wide": art,
                    "uri": f"heroic://launch?appName={app}&runner=legendary", "appid": None, "dir": g.get("install_path") or "\0"})
    return out


def running(games):
    """Return {key: seconds running} for games that have a live process."""
    live = {}
    try:
        up = float(open("/proc/uptime").read().split()[0])
    except Exception:
        return live
    by_app = {g["appid"]: g for g in games if g["appid"]}
    for p in glob.glob("/proc/[0-9]*/cmdline"):
        try:
            cmd = open(p, "rb").read().replace(b"\0", b" ").decode("utf-8", "replace")
        except Exception:
            continue
        if not cmd:
            continue
        hit = None
        m = re.search(r"SteamLaunch AppId=(\d+)", cmd)
        if m and m.group(1) in by_app:
            hit = by_app[m.group(1)]
        else:
            for g in games:
                if len(g["dir"]) > 8 and g["dir"] in cmd:
                    hit = g
                    break
        if hit:
            try:
                st = open(p[:-7] + "stat").read()
                start = int(st[st.rfind(")") + 2:].split()[19]) / HZ
                live[hit["key"]] = max(live.get(hit["key"], 0), up - start)
            except Exception:
                live.setdefault(hit["key"], 0)
    return live


def ago(ts):
    if not ts:
        return "never"
    s = max(0, time.time() - ts)
    for unit, n in (("yr", 31536000), ("mo", 2592000), ("wk", 604800), ("d", 86400), ("h", 3600)):
        if s >= n:
            return f"{int(s // n)} {unit} ago"
    return "just now"


def hours(mins):
    return f"{mins // 60} h" if mins >= 60 else f"{mins} m" if mins else "new"


EDITION = re.compile(r"^(remaster(ed)?|enhanced( edition)?|(.+ )?(game of the year|complete|definitive|deluxe|ultimate|gold|goty|anniversary|special|legendary|collector['\u2019]?s) edition|director['\u2019]?s cut)$", re.I)


def clean_title(t):
    """Drop a trailing edition suffix: 'The Witcher 3: Wild Hunt \u2014 Remastered' -> 'The Witcher 3: Wild Hunt'."""
    t = re.sub("[\u2122\u00ae\u00a9]", "", t).strip()
    for sep in (" \u2014 ", " \u2013 ", " - ", ": "):
        head, s, tail = t.rpartition(sep)
        if s and head and EDITION.match(tail.strip()):
            return head.strip()
    m = re.match(r"^(.+?)\s+((?:enhanced|game of the year|complete|definitive|ultimate|gold|goty|legendary|special|deluxe|anniversary) edition|director['\u2019]?s cut)$", t, re.I)
    return m.group(1) if m else t


def short_title(t):
    """Short uppercase cover label: AC ODYSSEY, GTA V, GOD OF WAR."""
    t = clean_title(t)
    t = re.sub(r"grand theft auto", "GTA", t, flags=re.I)
    t = re.sub(r"assassin['\u2019]?s creed", "AC", t, flags=re.I)
    t = re.split(r"\s[:\-\u2013\u2014]\s|:\s", t)[0].strip().upper()
    t = re.sub(r"\s+(ENHANCED EDITION|REMASTERED|EDITION|DEFINITIVE|COMPLETE|GAME OF THE YEAR)\b.*$", "", t)
    if len(t) > 20:
        t = t[:20].rsplit(" ", 1)[0]
    return t


def span(sec):
    h, m = int(sec // 3600), int(sec % 3600 // 60)
    return f"{h} H {m:02d} M" if h else f"{m} M"


def main():
    c = conf()
    games = steam_games(c["steam_root"]) + heroic_games(c["heroic_config"])
    live = running(games)
    games.sort(key=lambda g: (g["key"] in live, g["last"]), reverse=True)
    if not games:
        print(json.dumps({"count": 0, "label": "none installed", "more": "", "shelf": [],
                          "hero": {"title": "No games installed", "kicker": "LIBRARY", "sub": "Open Steam or Heroic to install one", "live": False,
                                   "cover": FALLBACK, "uri": "steam://open/games"}}))
        return
    h = games[0]
    is_live = h["key"] in live
    store = h["src"].title()
    hero = {
        "title": clean_title(h["title"]), "live": is_live, "uri": h["uri"],
        "kicker": f"NOW PLAYING · {span(live[h['key']])}" if is_live else "JUMP BACK IN",
        "sub": f"Session started {time.strftime('%H:%M', time.localtime(time.time() - live[h['key']]))} · {hours(h['mins'])} total · {store}" if is_live else f"Played {ago(h['last'])} · {hours(h['mins'])} total · {store}",
        "cover": link(h["wide"], h["key"] + "-wide") or FALLBACK,
    }
    n = int(c.get("shelf_size", 3))
    shelf = []
    for g in games[1:1 + n]:
        cover = link(g["tall"], g["key"] + "-tall")
        shelf.append({"title": g["title"], "short": short_title(g["title"]), "src": g["src"], "hours": hours(g["mins"]), "ago": ago(g["last"]),
                      "cover": cover or FALLBACK, "art": bool(cover), "uri": g["uri"]})
    extra = len(games) - 1 - len(shelf)
    print(json.dumps({"count": len(games), "label": f"{len(games)} installed", "more": f"+{extra} more" if extra > 0 else "",
                      "hero": hero, "shelf": shelf}, ensure_ascii=False))


if __name__ == "__main__":
    main()
