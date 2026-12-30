"""Read a page's posts, reels and insights. GET calls only.

This repository's logs are public, so the result is printed encrypted for big3yard/comments-cert.pem.
Decrypt: openssl cms -decrypt -binary -inform PEM -in block.txt -inkey comments-key.pem | gunzip
"""
import gzip
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "big3yard"))
import run as fb  # noqa: E402

G, out, errors = fb.GRAPH, {}, {}


def get(what, path, **params):
    try:
        return fb.call("GET", f"{G}/{path}", params=params)
    except (RuntimeError, fb.requests.RequestException) as e:
        errors.setdefault(what, str(e) if isinstance(e, RuntimeError) else type(e).__name__)
        return {}


def pages(what, path, limit, most, **params):
    rows, after = [], None
    while len(rows) < most:
        d = get(what, path, limit=limit, **params, **({"after": after} if after else {}))
        rows += d.get("data", [])
        after = d.get("paging", {}).get("cursors", {}).get("after")
        if not after or not d.get("data"):
            break
    return rows


me = get("me", "me", fields="id,name,followers_count,fan_count,category,about,link")
if me.get("id") != "112465853843545":  # by number, because the page is being renamed
    sys.exit("::error::This key does not open the expected page. Nothing was read.")
P = me["id"]
out["me"] = me
base = "id,created_time,status_type,message,permalink_url,application{name},shares"
counts = ",comments.limit(0).summary(true),reactions.limit(0).summary(true)"
out["posts"] = pages("posts", f"{P}/posts", 50, 300, fields=base + counts) or pages("posts basic", f"{P}/posts", 50, 300, fields=base)
out["reels"] = pages("reels", f"{P}/video_reels", 50, 300, fields="id,description,created_time,views,length,permalink_url")
out["videos"] = pages("videos", f"{P}/videos", 50, 200, fields="id,title,description,created_time,views,length")
now = int(time.time())
for m in ("page_media_view", "page_total_media_view_unique", "page_views_total", "page_post_engagements", "page_video_views",
          "page_daily_follows_unique", "page_daily_unfollows_unique", "page_follows"):
    out[m] = get(m, f"{P}/insights", metric=m, period="day", since=now - 89 * 86400, until=now).get("data")
out["by_followers"] = get("by_followers", f"{P}/insights", metric="page_media_view", breakdown="is_from_followers", period="day", since=now - 28 * 86400, until=now).get("data")
for m in ("page_follows_country", "page_follows_city", "page_fans_country", "page_fans_city"):
    out[m] = get(m, f"{P}/insights", metric=m, period="day").get("data")


def post_numbers(p):
    for m in ("post_media_view", "post_total_media_view_unique", "post_clicks"):
        d = get(m, f"{p['id']}/insights", metric=m, period="lifetime").get("data")
        if d:
            p[m] = d[0]["values"][0]["value"]


def reel_numbers(r):
    d = get("reel_insights", f"{r['id']}/video_insights").get("data", [])
    r["ins"] = {x["name"]: x["values"][0]["value"] for x in d}


SHOWS = ("1686751229585710", "1523929296345546", "1470837131389245", "1029724096352195", "1558055136192248", "1404807048284777", "4686485975005669")  # the cartoon reels
out["comments"] = {r: pages(f"comments {r}", f"{r}/comments", 50, 200, fields="id,message,created_time,like_count,permalink_url,from{name}") for r in SHOWS}
out["show_reels"] = {r: {**get(f"reel {r}", r, fields="description,created_time,views,length,published,status,privacy,is_crossposting_eligible,permalink_url"), "ins": get(f"ins {r}", f"{r}/video_insights").get("data")} for r in SHOWS}

with ThreadPoolExecutor(8) as pool:
    list(pool.map(post_numbers, out["posts"][:150]))
    list(pool.map(reel_numbers, out["reels"][:100]))
out["errors"] = errors
enc = subprocess.run(["openssl", "cms", "-encrypt", "-binary", "-aes256", "-outform", "PEM", str(ROOT / "big3yard/comments-cert.pem")],
                     input=gzip.compress(json.dumps(out, ensure_ascii=False).encode()), capture_output=True, check=True)
print(enc.stdout.decode())
