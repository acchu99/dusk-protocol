#!/usr/bin/env python3
"""Dusk Protocol store feeds for Eww.

  store.py epic    free games on Epic now, and next week's
  store.py steam   Steam specials, top sellers, new releases

Prints display-ready JSON. The last good answer is cached in ~/.cache/dusk,
so a failed request (offline, API hiccup) shows the previous data instead of nothing.
Standard library only.
"""
import json, os, re, sys, time, urllib.request

HOME = os.path.expanduser("~")
CONF = os.path.join(os.environ.get("XDG_CONFIG_HOME", HOME + "/.config"), "dusk", "dusk.json")
CACHE = os.path.join(os.environ.get("XDG_CACHE_HOME", HOME + "/.cache"), "dusk")
EPIC = "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country={cc}"
STEAM = "https://store.steampowered.com/api/featuredcategories?cc={cc}"
SEARCH = "https://store.steampowered.com/search/results/?query&start=0&count=30&filter={f}&category1=998&cc={cc}&infinite=1"
FREE_PAGE = "https://store.epicgames.com/en-US/free-games"
# Valve hardware shows up in the Steam lists; this panel is for games.
HARDWARE = re.compile(r"^(steam\s+(deck|machine|frame|controller|link)|valve\s+index)\b", re.I)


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


def epic_url(e):
    """Store page for one Epic element, or the free-games page when the API gives no slug."""
    slugs = [m.get("pageSlug") for m in (e.get("offerMappings") or [])]
    slugs += [m.get("pageSlug") for m in ((e.get("catalogNs") or {}).get("mappings") or [])]
    slugs += [e.get("productSlug"), e.get("urlSlug")]
    for s in slugs:
        if s and re.fullmatch(r"[\w\-/]+", s):
            return "https://store.epicgames.com/en-US/p/" + s.split("/")[0]
    return FREE_PAGE


def epic(c):
    els = get(EPIC.format(cc=c["store_country"].upper()))["data"]["Catalog"]["searchStore"]["elements"]
    now, nxt, nxt_start = [], [], 0
    for e in els:
        promo = e.get("promotions") or {}
        cur = [o for grp in (promo.get("promotionalOffers") or []) for o in (grp.get("promotionalOffers") or [])]
        up = [o for grp in (promo.get("upcomingPromotionalOffers") or []) for o in (grp.get("promotionalOffers") or [])]
        price = ((e.get("price") or {}).get("totalPrice") or {}).get("discountPrice")
        if cur and price == 0:
            now.append({"title": e["title"], "left": until(parse_ts(cur[0].get("endDate", ""))), "url": epic_url(e)})
        elif up and (up[0].get("discountSetting") or {}).get("discountPercentage") == 0:
            start = parse_ts(up[0].get("startDate", ""))
            nxt.append({"title": e["title"], "left": until(start, "", "in "), "url": epic_url(e)})
            nxt_start = start if not nxt_start else min(nxt_start, start)
    return {
        "now": now or [{"title": "Nothing free right now", "left": "", "url": FREE_PAGE}], "has_now": bool(now),
        "next": nxt or [{"title": "Not announced yet", "left": "", "url": FREE_PAGE}], "has_next": bool(nxt),
        "next_label": "NEXT · " + time.strftime("%a %-d %b", time.localtime(nxt_start)).upper() if nxt_start else "NEXT",
    }


def money(cents):
    v = cents / 100
    return f"${v:.2f}" if cents % 100 else f"${v:.0f}"


def search_items(f, cc):
    """Extra games from the store search (category 998 = games only), shaped like the featured items."""
    req = urllib.request.Request(SEARCH.format(f=f, cc=cc), headers={"User-Agent": "dusk-protocol-panel"})
    with urllib.request.urlopen(req, timeout=15) as r:
        html = json.load(r).get("results_html") or ""
    out = []
    for row in re.split(r'(?=<a [^>]*data-ds-appid=)', html)[1:]:
        m = re.search(r'data-ds-appid="(\d+)', row)
        t = re.search(r'<span class="title">(.*?)</span>', row, re.S)
        d = re.search(r'data-discount="(\d+)"', row)
        pr = re.search(r'data-price-final="(\d+)"', row)
        if m and t and pr:
            out.append({"id": int(m.group(1)), "name": re.sub(r"<[^>]+>", "", t.group(1)).replace("&amp;", "&").replace("&#39;", "'").strip(),
                        "discount_percent": int(d.group(1)) if d else 0, "final_price": int(pr.group(1)), "type": 0})
    return out


def steam(c):
    data = get(STEAM.format(cc=c["store_country"]))
    rows = int(c.get("store_rows", 8))

    def items(key, more=None):
        seen, out = set(), []
        pool = list((data.get(key) or {}).get("items") or [])
        if more and sum(1 for i in pool if (i.get("final_price") or 0) > 0 and not HARDWARE.match(i.get("name") or "")) < rows:
            try:
                pool += search_items(more, c["store_country"])
            except Exception:
                pass
        for it in pool:
            if it.get("id") in seen or not it.get("name") or HARDWARE.match(it["name"]):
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
    for key, more in (("top_sellers", "topsellers"), ("new_releases", "popularnew")):
        paid = [i for i in items(key, more) if (i.get("final_price") or 0) > 0][:rows]
        lists.append([{
            "badge": str(n + 1), "bclass": "rk", "name": i["name"],
            "sub": f"-{i['discount_percent']}%" if i.get("discount_percent") else "", "subclass": "off",
            "now": money(i["final_price"]), "url": url(i),
        } for n, i in enumerate(paid)])
    return {"lists": lists, "ok": True}


EMPTY = {
    "epic": {"now": [{"title": "Could not reach Epic", "left": "", "url": FREE_PAGE}], "has_now": False, "next": [], "has_next": False, "next_label": "NEXT", "updated": "offline"},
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
