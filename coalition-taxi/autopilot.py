"""Post the next approved episode if one is due. Runs from .github/workflows/coalition-taxi-autopilot.yml.

This is political comedy, so the folder episodes/ is the approval list: a script is added there only once Sabelo
has said yes to it. An empty folder means nothing is posted. Slots, catching up and the Facebook calls are the ones
in big3yard/run.py: 07:00, 13:00 and 19:00 South African time.

Usage: python autopilot.py [--due | --now]
"""
import datetime as dt
import json
import subprocess
import sys
from pathlib import Path

import page
from page import fb

HERE = Path(__file__).parent
STATE = HERE / "posted.json"
LOW = 6  # two days of episodes


def queue(posted, now):
    """Approved episodes that are not out yet, in file order: each one ends by teasing the next."""
    today = now.astimezone(fb.SAST).date().isoformat()
    done = {p["id"] for p in posted}
    found = []
    for f in sorted((HERE / "episodes").glob("*.json")):
        ep = json.loads(f.read_text(encoding="utf-8"))
        if f.stem not in done and ep.get("from", today) <= today <= ep.get("expires", today):
            found.append(f)
    return found


def build(path, out):
    # Its own process, because big3yard has modules with the same names.
    subprocess.run([sys.executable, str(HERE / "make.py"), str(path), str(out)], check=True)
    return json.loads(path.read_text(encoding="utf-8"))


def main(args):
    now = dt.datetime.now(dt.timezone.utc)
    posted = json.loads(STATE.read_text()) if STATE.exists() else []
    ready = queue(posted, now)
    go = bool(ready) and ("--now" in args or fb.due(posted, now))
    if "--due" in args:
        if len(ready) < LOW:
            print(f"::warning::Only {len(ready)} approved episodes left.", file=sys.stderr)
        print("yes" if go else "no")
        return
    if not go:
        print("Nothing to post.")
        return
    page.open_page()
    for path in ready:
        try:
            ep = build(path, HERE / "reel.mp4")
            break
        except (subprocess.CalledProcessError, ValueError) as e:  # one broken episode must not stop the page
            print(f"::warning::skipped {path.name}: {e}")
    else:
        sys.exit("No episode could be made.")
    vid = fb.already_up(ep["caption"])
    fresh = not vid
    if fresh:
        vid = fb.publish(HERE / "reel.mp4", ep["caption"])
    # Record it before waiting: from here a second attempt would be a double post.
    posted.append({"id": ep["id"], "at": now.isoformat(timespec="seconds"), "video": vid})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    live = fb.wait_live(vid) if fresh else True
    page.note(f"Posted {ep['id']}: https://www.facebook.com/reel/{vid}" + ("" if live else " (still processing)"))


if __name__ == "__main__":
    main(sys.argv[1:])
