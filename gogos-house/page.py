"""The Gogo's House Facebook page: check it, brand it, or post one episode that Sabelo approved.

Usage: python page.py check | brand | post episode-1
Uses the Facebook calls in big3yard/run.py, with this page's own key from the environment.
"""
import os
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "big3yard"))
import run as fb  # noqa: E402

NAMES = ("Herbal Organic Life", "Gogo's House")
ABOUT = "Everybody eats. Nobody confesses. South African family comedy cartoons with Gogo, Uncle Vusi, Thandi and Junior."


def ours(name):
    """Phones type a curly apostrophe, so both spellings count."""
    return name.replace("\u2019", "'") in NAMES


def note(text):
    print("::notice::" + " ".join(str(text).split()))


def attempt(what, *a, **kw):
    try:
        out = fb.call(*a, **kw)
        note(f"{what}: done")
        return out
    except RuntimeError as e:
        note(f"{what}: refused. {e}")


def open_page():
    """Accept the page's own key, or the key of the person who runs it, and stop unless it is the right page."""
    page = fb.call("GET", f"{fb.GRAPH}/me", params={"fields": "id,name"})
    if not ours(page["name"]):
        try:
            pages = fb.call("GET", f"{fb.GRAPH}/me/accounts", params={"fields": "id,name,access_token", "limit": 100}).get("data", [])
        except RuntimeError:
            pages = []
        page = next((p for p in pages if ours(p["name"]) and "access_token" in p), None)
        if not page:
            sys.exit("::error::This key does not open Herbal Organic Life. Tick that page when creating the key. Nothing was changed.")
        os.environ["FB_PAGE_TOKEN"] = page["access_token"]
    fb.PAGE_ID = page["id"]
    note(f"The key opens {page['name']}")


def check():
    left = fb.days_left()
    note("The key does not expire" if left is None else f"The key works for {left:.0f} more days")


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
    if not os.environ.get("FB_PAGE_TOKEN", "").strip():
        note("The secret GOGOS_HOUSE_PAGE_TOKEN is not saved yet, so nothing was done.")
        sys.exit(0)
    open_page()
    {"check": check, "brand": brand, "post": post}[sys.argv[1]](*sys.argv[2:])
