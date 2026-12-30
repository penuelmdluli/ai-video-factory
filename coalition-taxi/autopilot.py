"""Post the approved episodes. Runs from .github/workflows/coalition-taxi-autopilot.yml.

This is political comedy, so the folder episodes/ is the approval list: a script is added there only once Sabelo
has said yes to it. An empty folder means nothing is posted.

The slots are 07:00, 13:00 and 19:00 South African time. A run posts one episode at once if a slot was missed, and hands
Facebook the ones for the next AHEAD hours, which it publishes at their own slots. GitHub's timer starts only two or three
times a day, at odd hours, so AHEAD must be longer than its gaps. It must not be much longer either: of the reels handed
over 29 to 65 hours ahead at the end of December 2026, four of five got 0 to 2 views, against about 240 for the others.
The Facebook calls are the ones in big3yard/run.py.

Usage: python autopilot.py [--due | --now | --take-back]
--take-back deletes the reels that Facebook still holds, so that the next run hands them over again.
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
AHEAD = dt.timedelta(hours=14)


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
    """The slots within AHEAD that have no episode yet, soonest first."""
    taken = [dt.datetime.fromisoformat(p["at"]) for p in posted]
    hour = now.astimezone(fb.SAST).replace(minute=0, second=0, microsecond=0)
    for _ in range(AHEAD // dt.timedelta(hours=1)):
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


def take_back(posted, now):
    """Delete the reels that Facebook has not published yet. Published ones are never touched."""
    for p in [p for p in posted if dt.datetime.fromisoformat(p["at"]) > now]:
        if fb.call("GET", f"{fb.GRAPH}/{p['video']}", params={"fields": "published"}).get("published") is not False:
            print(f"{p['id']} is already published, so it stays.")
            continue
        fb.call("DELETE", f"{fb.GRAPH}/{p['video']}")
        posted.remove(p)
        STATE.write_text(json.dumps(posted, indent=1) + "\n")
        print(f"Took back {p['id']}")


def record(posted, episode, at, vid):
    # Written before anything else can fail: a second attempt would be a double post.
    posted.append({"id": episode, "at": at.astimezone(dt.timezone.utc).isoformat(timespec="seconds"), "video": vid})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")


def main(args):
    now = dt.datetime.now(dt.timezone.utc)
    posted = json.loads(STATE.read_text()) if STATE.exists() else []
    if "--take-back" in args:
        page.open_page()
        take_back(posted, now)
        return
    ready = queue(posted, now)
    wanted = bool(ready) and ("--now" in args or fb.due(posted, now) or any(free_slots(posted, now)))
    if "--due" in args:
        print("yes" if wanted else "no")
        return
    if not wanted:
        print("Nothing to post.")
        return
    page.open_page()
    at_once = "--now" in args or fb.due(posted, now)
    for path in ready:
        if not at_once and not any(free_slots(posted, dt.datetime.now(dt.timezone.utc))):
            break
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
            at = next(free_slots(posted, now), None)
            if not at:
                break
            vid = schedule(HERE / "reel.mp4", ep["caption"], at)
            record(posted, ep["id"], at, vid)
            print(f"Scheduled {ep['id']} for {at:%a %d %b %H:%M}: {vid} {accepted(vid)}")


if __name__ == "__main__":
    main(sys.argv[1:])
