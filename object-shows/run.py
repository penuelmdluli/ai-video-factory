"""Fill the coming days of one show. Run: python run.py phone   (see .github/workflows/object-shows.yml)

Each show has three slots a day, South African time, in its show.json. A run hands Facebook one reel for every free slot of the
next 20 hours, and Facebook publishes them by itself at the right time. So the page keeps going when GitHub's timer does not
start for hours, which happens. A slot that was missed today is made up at once.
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
AHEAD = dt.timedelta(hours=14)  # reels that Facebook held for 16 hours or more mostly got no views (1 January 2027)
NOTICE = dt.timedelta(minutes=30)  # Facebook wants 10 minutes, and the reel has to be made first


def settings(show):
    return json.loads((SHOWS / show / "show.json").read_text(encoding="utf-8"))


def active():
    """The shows that post. "paused" in show.json gives the reason why one does not."""
    return [d.name for d in sorted(SHOWS.iterdir()) if d.is_dir() and not settings(d.name).get("paused")]


def due(posted, now, slots):
    """True when fewer reels went up today than the slots that have come round."""
    times = [t for p in posted if (t := dt.datetime.fromisoformat(p["at"])) <= now + EARLY]
    today = sum(t.astimezone(SAST).date() == (now + EARLY).astimezone(SAST).date() for t in times)
    local = (now + EARLY).astimezone(SAST)
    return today < sum(local.hour >= s for s in slots) and (not times or now - max(times) >= GAP)


def free(posted, now, slots):
    """The coming slots that have no reel yet."""
    times = [dt.datetime.fromisoformat(p["at"]) for p in posted]
    first = now.astimezone(SAST).replace(minute=0, second=0, microsecond=0)
    hours = [first + dt.timedelta(hours=h) for h in range(1, AHEAD // dt.timedelta(hours=1) + 1)]
    return [h for h in hours if h.hour in slots and h - now >= NOTICE and all(abs(h - t) >= GAP for t in times)]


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
    for _ in range(8):  # few and slow: all our shows share one limit on calls to Facebook
        time.sleep(40)
        try:
            status = studio.call(show, "status", video=vid).get("status", {})
        except RuntimeError as e:  # the reel is already with Facebook, so the other slots must still get theirs
            print(f"::warning::{show}: could not ask about {vid}: {e}")
            return False
        if status.get("video_status") == "ready" or status.get("publishing_phase", {}).get("status") == "complete":
            return True
        if status.get("video_status") == "error" or "error" in (status.get("processing_phase", {}).get("status"), status.get("publishing_phase", {}).get("status")):
            raise RuntimeError(f"Facebook refused the reel while processing it: {json.dumps(status)[:400]}")
    print("Still processing after 5 minutes:", json.dumps(status)[:300])
    return False


def main():
    a = argparse.ArgumentParser()
    a.add_argument("show", nargs="?", help="phone, fridge or family")
    a.add_argument("--now", action="store_true", help="post even if no slot is due")
    a.add_argument("--take-back", action="store_true", help="first take back the reels that Facebook would hold for too long")
    a.add_argument("--dry-run", action="store_true", help="make the reel, post nothing")
    a.add_argument("--due", action="store_true", help="only list the shows that have a reel to post or to schedule, as JSON")
    a.add_argument("--list", action="store_true", help="only list the shows that are not paused, as JSON")
    a.add_argument("--out", default="reel.mp4")
    o = a.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    state = lambda show: SHOWS / show / "posted.json"
    history = lambda show: json.loads(state(show).read_text()) if state(show).exists() else []
    slots = lambda show: settings(show)["slots"]
    if o.due or o.list:
        wants = lambda show: due(history(show), now, slots(show)) or (free(history(show), now, slots(show)) and any(queue(show, history(show), now)))
        print(json.dumps([show for show in active() if o.list or wants(show)]))
        return
    show = o.show
    if o.take_back:
        take_back(show, history(show), state(show), now)
    if o.now or o.dry_run or due(history(show), now, slots(show)):
        if not one(show, history(show), state(show), o):
            sys.exit(f"No episode could be made. Add new files to object-shows/shows/{show}/episodes.")
    if o.dry_run or o.now:
        return
    for at in free(history(show), now, slots(show)):
        if at - dt.datetime.now(dt.timezone.utc) < NOTICE:
            continue  # it came too close while the others were being made; the next run posts it late
        if not one(show, history(show), state(show), o, at):
            print(f"::warning::{show}: no new episode for {at:%a %d %b %H:%M} and later")
            break


def too_long(p, now):
    """True for a reel that is still waiting and was uploaded too long before its time."""
    at = dt.datetime.fromisoformat(p["at"])
    made = dt.datetime.fromisoformat(p["made"]) if "made" in p else now
    return at - now > NOTICE * 2 and at - made > AHEAD + GAP


def take_back(show, posted, state, now):
    """Take the reels back that Facebook has held for too long. Their episodes are free again, and are uploaded fresh later."""
    for p in [p for p in posted if too_long(p, now)]:
        try:
            studio.call(show, "takeback", video=p["video"])
        except RuntimeError as e:  # the limit on calls, usually. The reel stays where it is, and the free slots still get theirs.
            print(f"::warning::{show}: could not take {p['id']} back: {e}")
            return
        posted.remove(p)
        state.write_text(json.dumps(posted, indent=1) + "\n")
        print(f"::notice::{show}: took {p['id']} back")


def one(show, posted, state, o, at=None):
    """Make the next episode and post it, now or at a later time. False when there is none left."""
    now = at or dt.datetime.now(dt.timezone.utc)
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
        return False
    if o.dry_run:
        return True
    vid = already_up(show, ep["caption"]) if path in fresh else None
    if vid:
        print("This one is already on the page, so it is only being recorded.")
        now = dt.datetime.now(dt.timezone.utc)
    else:
        vid = studio.call(show, "post", file=o.out, caption=ep["caption"], **({"at": int(at.timestamp())} if at else {}))["video_id"]
    # Record it before waiting: from here a second attempt would be a double post.
    teased = {"next": after.stem} if after else {}
    posted.append({"id": ep["id"], "at": now.astimezone(dt.timezone.utc).isoformat(timespec="seconds"), "video": vid, **teased,
                   **({"made": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")} if at else {})})
    state.write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(show, vid)
    print(f"::notice::{'Scheduled' if at else 'Posted'} {show} {ep['id']}: https://www.facebook.com/reel/{vid}"
          + (f" for {at:%a %d %b %H:%M}" if at else "") + ("" if live else " (still processing)"))
    return True


if __name__ == "__main__":
    main()
