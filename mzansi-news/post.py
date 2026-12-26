"""Post one approved Mzansi News episode to Mzansi Daily News: python post.py episode-1

Uses the Facebook calls in big3yard/run.py. Running it again never posts twice: it looks for the caption first.
"""
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
os.environ["FB_PAGE_ID"] = "112465853843545"
sys.path.insert(0, str(HERE.parent / "big3yard"))
import run as fb  # noqa: E402


def note(text):
    print(f"::notice::{text}")


def main(episode):
    if not re.fullmatch(r"episode-\d+", episode):
        sys.exit("::error::Name an episode, such as episode-1.")
    me = fb.call("GET", f"{fb.GRAPH}/me", params={"fields": "id,name"})
    if me["id"] != fb.PAGE_ID:
        sys.exit(f"::error::Wrong page: this key opens '{me['name']}'. Nothing was posted.")
    caption = (HERE / episode / "caption.txt").read_text(encoding="utf-8").strip()
    vid = fb.already_up(caption)
    if vid:
        note(f"Already on the page: https://www.facebook.com/reel/{vid}")
    else:
        vid = fb.publish(HERE / episode / "reel.mp4", caption)
        note(f"Sent to {me['name']}: https://www.facebook.com/reel/{vid}")
    live = fb.wait_live(vid)
    note(f"{'Live' if live else 'Still processing'}: https://www.facebook.com/reel/{vid}")


if __name__ == "__main__":
    main(sys.argv[1])
