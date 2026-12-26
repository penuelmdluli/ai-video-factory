"""The Coalition Taxi's Facebook page: check it, rebrand it, or post one episode that Sabelo approved.

Usage: python page.py check | reels | brand | post episode-1 | recaption episode-1
Uses the Facebook calls in big3yard/run.py, with this page's own key and id from the environment.
"""
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "big3yard"))
import run as fb  # noqa: E402

NAMES = ("Mzansi Careers", "The Coalition Taxi")
ABOUT = "Five drivers, one steering wheel, no wheels. South African political comedy. Satire: every character is made up."


def note(text):
    print("::notice::" + " ".join(str(text).split()))


def open_page():
    me = fb.call("GET", f"{fb.GRAPH}/me", params={"fields": "id,name,followers_count,link,category,about"})
    if me["id"] != fb.PAGE_ID or me["name"] not in NAMES:
        sys.exit(f"::error::Wrong page: this key opens '{me['name']}'. Nothing was changed.")
    note(json.dumps(me))


def attempt(what, *a, **kw):
    try:
        out = fb.call(*a, **kw)
        note(f"{what}: done")
        return out
    except RuntimeError as e:
        note(f"{what}: refused. {e}")


def check():
    try:
        scopes = fb.call("GET", f"{fb.GRAPH}/debug_token", params={"input_token": os.environ["FB_PAGE_TOKEN"].strip()})["data"]
        note("rights: " + ", ".join(scopes.get("scopes", [])) + f"; expires_at {scopes.get('expires_at')}")
    except RuntimeError as e:
        note(f"rights: {e}")
    posts = attempt("recent posts", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}/posts",
                    params={"fields": "created_time,application{name},status_type,message", "limit": 12}) or {}
    note(" || ".join(f"{p['created_time'][:16]} [{p.get('application', {}).get('name')}] {p.get('status_type')} {p.get('message', '')[:50]}"
                     for p in posts.get("data", [])))
    later = attempt("scheduled posts", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}/scheduled_posts", params={"fields": "id,scheduled_publish_time", "limit": 50})
    if later is not None:
        note(f"{len(later.get('data', []))} posts already scheduled")


def reels():
    """How each reel is doing, and the comments on it, for the job log."""
    data = attempt("reels", "GET", f"{fb.GRAPH}/{fb.PAGE_ID}/video_reels", params={"fields": "id,description,views,created_time", "limit": 10}) or {}
    for r in data.get("data", []):
        if "Coalition Taxi" not in r.get("description", ""):
            continue
        note(f"reel {r['id']} {r.get('created_time')} views {r.get('views')}: {r['description'][:50]}")
        c = attempt("comments", "GET", f"{fb.GRAPH}/{r['id']}/comments", params={"fields": "id,message,like_count,created_time", "limit": 50, "summary": "true"}) or {}
        for m in c.get("data", []):
            note(f"comment {m['id']} likes {m.get('like_count')}: {m.get('message', '')[:300]}")


def recaption(episode):
    """Give the reel that is already up the caption now in caption.txt. Found by its number in reel_id.txt."""
    vid = (HERE / episode / "reel_id.txt").read_text().strip()
    attempt("new caption", "POST", f"{fb.GRAPH}/{vid}", data={"description": (HERE / episode / "caption.txt").read_text(encoding="utf-8").strip()})


def brand():
    with open(HERE / "branding/profile.png", "rb") as f:
        attempt("profile picture", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}/picture", files={"source": f})
    with open(HERE / "branding/cover.png", "rb") as f:
        photo = attempt("cover upload", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}/photos", data={"published": "false"}, files={"source": f})
    if photo:
        attempt("cover picture", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}", data={"cover": photo["id"]})
    attempt("about text", "POST", f"{fb.GRAPH}/{fb.PAGE_ID}", data={"about": ABOUT})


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
    open_page()
    {"check": check, "reels": reels, "brand": brand, "post": post, "recaption": recaption}[sys.argv[1]](*sys.argv[2:])
