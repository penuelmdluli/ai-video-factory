"""The Gogo's House Facebook page: check it, brand it, or post one video by hand.

Usage: python page.py pawsome|news check | backup | brand | cover | stats | post episode-1
Uses the Facebook calls in big3yard/run.py, with the chosen page's own key from the environment.
"""
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "big3yard"))
import run as fb  # noqa: E402

# The pages Sabelo may choose from. Each has a key that already works. Only a page with "brand" may be renamed or restyled.
PAGES = {
    "pawsome": dict(key="KEY_PAWSOME", names=("Pawsome Daily", "Gogo's House"), brand=True),
    "news": dict(key="KEY_NEWS", names=("Mzansi Daily News",), brand=False),
}
ABOUT = "Gogo means grandma. Everybody eats, nobody confesses. New family comedy cartoons every day."
DESCRIPTION = ("Gogo runs the kitchen, the grocery money never lasts, and everyone has an excuse. Gogo's House is an original "
               "South African family comedy cartoon. All characters are made up.")


def ours(name, names):
    """Phones type a curly apostrophe, so both spellings count."""
    return name.replace("\u2019", "'") in names


def note(text):
    print("::notice::" + " ".join(str(text).split()))


def attempt(what, *a, **kw):
    try:
        out = fb.call(*a, **kw)
        note(f"{what}: done")
        return out
    except RuntimeError as e:
        note(f"{what}: refused. {e}")


def open_page(which):
    """Use the chosen page's key, and stop unless it opens that page."""
    os.environ["FB_PAGE_TOKEN"] = os.environ[PAGES[which]["key"]]
    page = fb.call("GET", f"{fb.GRAPH}/me", params={"fields": "id,name"})
    if not ours(page["name"], PAGES[which]["names"]):
        sys.exit(f"::error::Wrong page: this key opens '{page['name']}'. Nothing was changed.")
    fb.PAGE_ID = page["id"]
    note(f"The key opens {page['name']}")


def check():
    left = fb.days_left()
    note("The key does not expire" if left is None else f"The key works for {left:.0f} more days")


def backup():
    """Keep the page's pictures and text, so they can be put back, and list what posts there. Read-only."""
    out = HERE / "backup"
    out.mkdir(exist_ok=True)
    info = attempt("page text", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}", params={"fields": "id,name,about,description,category,website,followers_count,cover{source,id}"})
    pic = attempt("current profile picture", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}/picture", params={"redirect": "false", "width": 1080, "height": 1080})
    (out / "page.json").write_text(json.dumps(info, indent=1, ensure_ascii=False), encoding="utf-8")
    for name, url in (("profile", pic["data"]["url"]), ("cover", (info.get("cover") or {}).get("source"))):
        if url:
            r = fb.requests.get(url, timeout=60)
            r.raise_for_status()
            (out / f"{name}.jpg").write_bytes(r.content)
            note(f"{name}: {len(r.content)} bytes saved")
    posts = attempt("recent posts", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}/posts",
                    params={"fields": "created_time,application{name},status_type,message", "limit": 25}) or {}
    (out / "recent-posts.json").write_text(json.dumps(posts.get("data", []), indent=1, ensure_ascii=False), encoding="utf-8")


def brand():
    with open(HERE / "branding/profile.png", "rb") as f:
        attempt("profile picture", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}/picture", files={"source": f})
    cover()


def cover():
    """The cover and the text, without a new profile picture (that would show as a post)."""
    with open(HERE / "branding/cover.png", "rb") as f:
        photo = attempt("cover upload", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}/photos", data={"published": "false"}, files={"source": f})
    if photo:
        attempt("cover picture", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}", data={"cover": photo["id"]})
    attempt("about text", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}", data={"about": ABOUT})
    attempt("description", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}", data={"description": DESCRIPTION})


def stats():
    """Views and counts of the latest reels, and what else posted. Numbers only: these logs are public. Read-only."""
    reels = fb.call("GET", f"{fb.GRAPH}/{fb.PAGE_ID}/video_reels", params={"fields": "id,created_time,published,length,views,likes.summary(true).limit(0),comments.summary(true).limit(0)", "limit": 20}).get("data", [])
    for r in reels:
        n = lambda k: r.get(k, {}).get("summary", {}).get("total_count")
        note(f"reel {r['id']} {r['created_time'][5:16]} published={r.get('published')} {r.get('length', 0):.0f}s views={r.get('views')} likes={n('likes')} comments={n('comments')}")
        if n("comments") and r.get("published"):
            print("has comments")
    feed = attempt("posts", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}/posts", params={"fields": "created_time,application{name},status_type", "limit": 15}) or {}
    note("posts: " + "; ".join(f"{p['created_time'][5:16]} {p.get('application', {}).get('name')}" for p in feed.get("data", [])))
    for r in [r for r in reels if r.get("published")][:14]:
        got = fb.call("GET", f"{fb.GRAPH}/{r['id']}", params={"fields": "status,video_insights.metric(fb_reels_total_plays,blue_reels_play_count,post_impressions_unique,post_video_avg_time_watched)"})
        nums = {m["name"]: m["values"][0]["value"] for m in got.get("video_insights", {}).get("data", []) if m.get("values")}
        note(f"{r['id']} {nums} {json.dumps(got.get('status', {}).get('publishing_phase'))}")


def postpone(only=None):
    """Move the reels in held.json, which Facebook has not published yet, to the end of January. Nothing is deleted."""
    import datetime as dt
    for n, p in enumerate(json.loads((HERE / "held.json").read_text())):
        if only and p["id"] != only:
            continue
        url, fields = f"{fb.GRAPH}/{p['video']}", {"fields": "published,scheduled_publish_time,status"}
        was = attempt(f"{p['id']} before", "GET", url, params=fields)
        if not was or was.get("published") is not False:
            note(f"{p['id']}: left alone, published={was and was.get('published')}")
            continue
        when = dt.datetime(2027, 1, 24, 6, tzinfo=dt.timezone.utc) + dt.timedelta(hours=n)
        attempt(f"{p['id']} move", "POST", url, data={"scheduled_publish_time": int(when.timestamp()), "published": "false"})
        now = attempt(f"{p['id']} after", "GET", url, params=fields) or {}
        note(f"{p['id']}: was {was.get('scheduled_publish_time')} now {now.get('scheduled_publish_time')} published={now.get('published')}")


def post(episode):
    caption = (HERE / episode / "caption.txt").read_text(encoding="utf-8").strip()
    vid = fb.already_up(caption)
    if vid:
        note(f"Already on the page: https://www.facebook.com/reel/{vid}")
        return
    vid = fb.publish(HERE / episode / "reel.mp4", caption)
    note(f"Sent: https://www.facebook.com/reel/{vid}")
    live = fb.wait_live(vid)
    note(f"{'Live' if live else 'Still processing'}: https://www.facebook.com/reel/{vid}")


if __name__ == "__main__":
    which, action, *rest = sys.argv[1:]
    if action in ("brand", "cover") and not PAGES[which]["brand"]:
        sys.exit("::error::This page keeps its own name and pictures. Nothing was changed.")
    open_page(which)
    {"check": check, "backup": backup, "brand": brand, "cover": cover, "stats": stats, "postpone": postpone, "post": post}[action](*rest)
