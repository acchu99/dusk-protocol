#!/usr/bin/env python3
"""Dusk Protocol store feeds for Eww.

  store.py epic    free games on Epic now, and next week's
  store.py steam   Steam specials, top sellers, new releases

Prints display-ready JSON. The last good answer is cached in ~/.cache/dusk,
so a failed request (offline, API hiccup) shows the previous data instead of nothing.
Standard library only.
"""
import json, os, sys, time, urllib.request

HOME = os.path.expanduser("~")
CONF = os.path.join(os.environ.get("XDG_CONFIG_HOME", HOME + "/.config"), "dusk", "dusk.json")
CACHE = os.path.join(os.environ.get("XDG_CACHE_HOME", HOME + "/.cache"), "dusk")
EPIC = "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country={cc}"
STEAM = "https://store.steampowered.com/api/featuredcategories?cc={cc}"


def conf():
    c = {"store_rows": 8, "store_country": "us"}
    try:
        with open(CONF) as f:
            c.update(json.load(f))
    except Exception:
        pass
    return c


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "dusk-protocol-panel"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.load(r)


def parse_ts(s):
    try:
        return time.mktime(time.strptime(s[:19], "%Y-%m-%dT%H:%M:%S")) - time.timezone
    except Exception:
        return 0


def until(ts, suffix=" left", prefix=""):
    s = ts - time.time()
    if ts <= 0 or s <= 0:
        return ""
    if s >= 86400:
        return f"{prefix}{int(s // 86400)} d{suffix}"
    if s >= 3600:
        return f"{prefix}{int(s // 3600)} h{suffix}"
    return f"{prefix}{max(1, int(s // 60))} m{suffix}"


def epic(c):
    els = get(EPIC.format(cc=c["store_country"].upper()))["data"]["Catalog"]["searchStore"]["elements"]
    now, nxt, nxt_start = [], [], 0
    for e in els:
        promo = e.get("promotions") or {}
        cur = [o for grp in (promo.get("promotionalOffers") or []) for o in (grp.get("promotionalOffers") or [])]
        up = [o for grp in (promo.get("upcomingPromotionalOffers") or []) for o in (grp.get("promotionalOffers") or [])]
        price = ((e.get("price") or {}).get("totalPrice") or {}).get("discountPrice")
        if cur and price == 0:
            now.append({"title": e["title"], "left": until(parse_ts(cur[0].get("endDate", "")))})
        elif up and (up[0].get("discountSetting") or {}).get("discountPercentage") == 0:
            start = parse_ts(up[0].get("startDate", ""))
            nxt.append({"title": e["title"], "left": until(start, "", "in ")})
            nxt_start = start if not nxt_start else min(nxt_start, start)
    return {
        "now": now or [{"title": "Nothing free right now", "left": ""}], "has_now": bool(now),
        "next": nxt or [{"title": "Not announced yet", "left": ""}], "has_next": bool(nxt),
        "next_label": "NEXT · " + time.strftime("%a %-d %b", time.localtime(nxt_start)).upper() if nxt_start else "NEXT",
    }


def money(cents):
    v = cents / 100
    return f"${v:.2f}" if cents % 100 else f"${v:.0f}"


def steam(c):
    data = get(STEAM.format(cc=c["store_country"]))
    rows = int(c.get("store_rows", 8))

    def items(key):
        seen, out = set(), []
        for it in (data.get(key) or {}).get("items") or []:
            if it.get("id") in seen or not it.get("name"):
                continue
            seen.add(it["id"])
            out.append(it)
        return out

    def url(it):
        kind = {1: "sub", 2: "bundle"}.get(it.get("type"), "app")
        return f"https://store.steampowered.com/{kind}/{it['id']}"

    deals = sorted((i for i in items("specials") if i.get("discount_percent", 0) > 0), key=lambda i: -i["discount_percent"])[:rows]
    lists = [[{
        "badge": f"-{i['discount_percent']}%", "bclass": "b3" if i["discount_percent"] >= 70 else "b2" if i["discount_percent"] >= 50 else "b1",
        "name": i["name"], "sub": money(i.get("original_price") or 0), "subclass": "was", "now": money(i.get("final_price") or 0), "url": url(i),
    } for i in deals]]
    for key in ("top_sellers", "new_releases"):
        paid = [i for i in items(key) if (i.get("final_price") or 0) > 0][:rows]
        lists.append([{
            "badge": str(n + 1), "bclass": "rk", "name": i["name"],
            "sub": f"-{i['discount_percent']}%" if i.get("discount_percent") else "", "subclass": "off",
            "now": money(i["final_price"]), "url": url(i),
        } for n, i in enumerate(paid)])
    return {"lists": lists, "ok": True}


EMPTY = {
    "epic": {"now": [{"title": "Could not reach Epic", "left": ""}], "has_now": False, "next": [], "has_next": False, "next_label": "NEXT", "updated": "offline"},
    "steam": {"lists": [[], [], []], "ok": False, "updated": "offline"},
}


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    if which not in ("epic", "steam"):
        sys.exit("usage: store.py epic|steam")
    cache = os.path.join(CACHE, which + ".json")
    try:
        doc = (epic if which == "epic" else steam)(conf())
        doc["updated"] = "updated " + time.strftime("%H:%M")
        os.makedirs(CACHE, exist_ok=True)
        with open(cache + ".tmp", "w") as f:
            json.dump(doc, f, ensure_ascii=False)
        os.replace(cache + ".tmp", cache)
    except Exception as e:
        print(f"{which}: {e}", file=sys.stderr)
        try:
            with open(cache) as f:
                doc = json.load(f)
            doc["updated"] = doc.get("updated", "") + " (cached)"
        except Exception:
            doc = EMPTY[which]
    print(json.dumps(doc, ensure_ascii=False))


if __name__ == "__main__":
    main()
