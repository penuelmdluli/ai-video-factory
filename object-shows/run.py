"""Post the next episode of one show if one is due. Run: python run.py phone   (see .github/workflows/object-shows.yml)

Each show has three slots a day, South African time, in its show.json. Every run asks "how many should be up by now, and how
many are?", so a run that GitHub starts late, skips or that fails is made up by the next one, and an extra run posts nothing.
"""
import argparse
import datetime as dt
import json
import sys
import time
from pathlib import Path

import make
import studio

HERE = Path(__file__).parent
SHOWS = HERE / "shows"
SAST = dt.timezone(dt.timedelta(hours=2))
EARLY = dt.timedelta(minutes=20)
GAP = dt.timedelta(hours=2)
REPEAT_AFTER = dt.timedelta(days=45)


def settings(show):
    return json.loads((SHOWS / show / "show.json").read_text(encoding="utf-8"))


def active():
    """The shows that post. "paused" in show.json gives the reason why one does not."""
    return [d.name for d in sorted(SHOWS.iterdir()) if d.is_dir() and not settings(d.name).get("paused")]


def due(posted, now, slots):
    """True when fewer reels went up today than the slots that have come round."""
    times = [dt.datetime.fromisoformat(p["at"]) for p in posted]
    today = sum(t.astimezone(SAST).date() == (now + EARLY).astimezone(SAST).date() for t in times)
    local = (now + EARLY).astimezone(SAST)
    return today < sum(local.hour >= s for s in slots) and (not times or now - max(times) >= GAP)


def queue(show, posted, now):
    """Unposted episodes in file order, then the ones longest ago if the bank is empty."""
    last = {p["id"]: dt.datetime.fromisoformat(p["at"]) for p in posted}
    fresh, old = [], []
    for f in sorted((SHOWS / show / "episodes").glob("*.json")):
        ep = json.loads(f.read_text(encoding="utf-8"))
        dated, today = "expires" in ep, now.astimezone(SAST).date().isoformat()
        if ep.get("from", today) > today or ep.get("expires", today) < today:
            continue
        if f.stem not in last:
            fresh.append((not dated, f))  # news first, while it is still news
        elif not dated and now - last[f.stem] >= REPEAT_AFTER:
            old.append((last[f.stem], f))
    # The last reel told people what comes next. Keep that promise, even if newer episodes were added since.
    promised = posted[-1].get("next") if posted else None
    first = lambda q: sorted((f for _, f in sorted(q)), key=lambda f: f.stem != promised)
    return first(fresh), first(old)


def after_this(show, path, posted, now):
    """The episode that comes next, for the closing shot."""
    fresh, old = queue(show, posted, now)
    return next((f for f in fresh + old if f != path), None)


def already_up(show, caption):
    words = lambda s: "".join(s.split()).lower()  # someone posting by hand may change the spacing
    reels = studio.call(show, "latest").get("data", [])
    return next((r["id"] for r in reels if words(r.get("description", "")) == words(caption)), None)


def wait_live(show, vid):
    """Facebook processes a reel after accepting it, and can still refuse it then."""
    status = {}
    for _ in range(30):
        status = studio.call(show, "status", video=vid).get("status", {})
        if status.get("video_status") == "ready" or status.get("publishing_phase", {}).get("status") == "complete":
            return True
        if status.get("video_status") == "error" or "error" in (status.get("processing_phase", {}).get("status"), status.get("publishing_phase", {}).get("status")):
            raise RuntimeError(f"Facebook refused the reel while processing it: {json.dumps(status)[:400]}")
        time.sleep(10)
    print("Still processing after 5 minutes:", json.dumps(status)[:300])
    return False


def main():
    a = argparse.ArgumentParser()
    a.add_argument("show", nargs="?", help="phone, fridge or family")
    a.add_argument("--now", action="store_true", help="post even if no slot is due")
    a.add_argument("--dry-run", action="store_true", help="make the reel, post nothing")
    a.add_argument("--due", action="store_true", help="only list the shows that have a reel due, as JSON")
    a.add_argument("--list", action="store_true", help="only list the shows that are not paused, as JSON")
    a.add_argument("--out", default="reel.mp4")
    o = a.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    state = lambda show: SHOWS / show / "posted.json"
    history = lambda show: json.loads(state(show).read_text()) if state(show).exists() else []
    slots = lambda show: settings(show)["slots"]
    if o.due or o.list:
        print(json.dumps([show for show in active() if o.list or due(history(show), now, slots(show))]))
        return
    show, posted = o.show, history(o.show)
    if not (o.now or o.dry_run or due(posted, now, slots(show))):
        print("Nothing is due.")
        return
    fresh, old = queue(show, posted, now)
    print(f"{show}: {len(fresh)} new episodes left")
    for path in fresh + old:
        try:
            after = after_this(show, path, posted, now)
            ep = make.make(path, o.out, after=after)
            break
        except Exception as e:  # one broken episode must not stop the page
            print(f"::warning::skipped {path.name}: {e}")
    else:
        sys.exit(f"No episode could be made. Add new files to object-shows/shows/{show}/episodes.")
    if o.dry_run:
        return
    vid = already_up(show, ep["caption"]) if path in fresh else None
    if vid:
        print("This one is already on the page, so it is only being recorded.")
    else:
        vid = studio.call(show, "post", file=o.out, caption=ep["caption"])["video_id"]
    # Record it before waiting: from here a second attempt would be a double post.
    teased = {"next": after.stem} if after else {}
    posted.append({"id": ep["id"], "at": now.isoformat(timespec="seconds"), "video": vid, **teased})
    state(show).write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(show, vid)
    print(f"::notice::Posted {show} {ep['id']}: https://www.facebook.com/reel/{vid}" + ("" if live else " (still processing)"))


if __name__ == "__main__":
    main()
