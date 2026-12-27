"""Post the approved episodes. Runs from .github/workflows/coalition-taxi-autopilot.yml.

This is political comedy, so the folder episodes/ is the approval list: a script is added there only once Sabelo
has said yes to it. An empty folder means nothing is posted.

The slots are 07:00, 13:00 and 19:00 South African time. A run posts one episode at once if a slot was missed, and hands
the others to Facebook, which publishes each at its own slot. So nothing depends on GitHub's timer, which did not start
all day on 27 December 2026. The Facebook calls are the ones in big3yard/run.py.

Usage: python autopilot.py [--due | --now]
"""
import datetime as dt
import json
import subprocess
import sys
import time
from pathlib import Path

import page
from page import fb

HERE = Path(__file__).parent
STATE = HERE / "posted.json"
NOTICE = dt.timedelta(minutes=20)  # Facebook wants at least 10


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


def free_slots(posted, now):
    """The slots to come that have no episode yet, soonest first. Facebook takes reels up to 30 days ahead."""
    taken = [dt.datetime.fromisoformat(p["at"]) for p in posted]
    hour = now.astimezone(fb.SAST).replace(minute=0, second=0, microsecond=0)
    for _ in range(28 * 24):
        hour += dt.timedelta(hours=1)
        if hour.hour in fb.SLOTS and hour - now >= NOTICE and all(abs(hour - t) >= fb.GAP for t in taken):
            yield hour


def schedule(video, caption, at):
    """Hand Facebook a reel to publish at a later time, and wait until it has accepted the video."""
    vid = fb.call("POST", f"{fb.GRAPH}/{fb.PAGE_ID}/video_reels", data={"upload_phase": "start"})["video_id"]
    with open(video, "rb") as fh:
        fb.call("POST", f"https://rupload.facebook.com/video-upload/v24.0/{vid}", data=fh,
                headers={"offset": "0", "file_size": str(Path(video).stat().st_size), "Content-Type": "application/octet-stream"})
    fb.call("POST", f"{fb.GRAPH}/{fb.PAGE_ID}/video_reels",
            data={"upload_phase": "finish", "video_id": vid, "video_state": "SCHEDULED",
                  "scheduled_publish_time": int(at.timestamp()), "description": caption})
    return vid


def accepted(vid):
    """What Facebook says about a scheduled reel once it has processed it."""
    status = {}
    for _ in range(12):
        status = fb.call("GET", f"{fb.GRAPH}/{vid}", params={"fields": "status"}).get("status", {})
        if status.get("video_status") == "error" or status.get("processing_phase", {}).get("status") == "error":
            raise RuntimeError(f"Facebook refused the reel: {json.dumps(status)[:300]}")
        if status.get("processing_phase", {}).get("status") == "complete":
            break
        time.sleep(5)
    return json.dumps(status)[:300]


def record(posted, episode, at, vid):
    # Written before anything else can fail: a second attempt would be a double post.
    posted.append({"id": episode, "at": at.astimezone(dt.timezone.utc).isoformat(timespec="seconds"), "video": vid})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")


def main(args):
    now = dt.datetime.now(dt.timezone.utc)
    posted = json.loads(STATE.read_text()) if STATE.exists() else []
    ready = queue(posted, now)
    if "--due" in args:
        print("yes" if ready else "no")
        return
    if not ready:
        print("Nothing to post.")
        return
    page.open_page()
    at_once = "--now" in args or fb.due(posted, now)
    for path in ready:
        try:
            ep = build(path, HERE / "reel.mp4")
        except (subprocess.CalledProcessError, ValueError) as e:  # one broken episode must not stop the page
            print(f"::warning::skipped {path.name}: {e}")
            continue
        now = dt.datetime.now(dt.timezone.utc)
        up = fb.already_up(ep["caption"])
        if up:
            record(posted, ep["id"], now, up)
            print(f"{ep['id']} is already on the page, so it is only recorded.")
        elif at_once:
            vid = fb.publish(HERE / "reel.mp4", ep["caption"])
            record(posted, ep["id"], now, vid)
            live = fb.wait_live(vid)
            page.note(f"Posted {ep['id']}: https://www.facebook.com/reel/{vid}" + ("" if live else " (still processing)"))
            at_once = False
        else:
            at = next(free_slots(posted, now))
            vid = schedule(HERE / "reel.mp4", ep["caption"], at)
            record(posted, ep["id"], at, vid)
            print(f"Scheduled {ep['id']} for {at:%a %d %b %H:%M}: {vid} {accepted(vid)}")


if __name__ == "__main__":
    main(sys.argv[1:])
