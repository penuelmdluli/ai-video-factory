"""The Gogo's House Facebook page: check it, brand it, or post one episode that Sabelo approved.

Usage: python page.py pawsome|news check | brand | post episode-1
Uses the Facebook calls in big3yard/run.py, with the chosen page's own key from the environment.
"""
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
ABOUT = "Everybody eats. Nobody confesses. South African family comedy cartoons with Gogo, Uncle Vusi, Thandi and Junior."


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
    which, action, *rest = sys.argv[1:]
    if action == "brand" and not PAGES[which]["brand"]:
        sys.exit("::error::This page keeps its own name and pictures. Nothing was changed.")
    open_page(which)
    {"check": check, "brand": brand, "post": post}[action](*rest)
