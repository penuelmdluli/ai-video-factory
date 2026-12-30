"""Keep the page's next day filled. Runs from .github/workflows/big3yard.yml.

Slots are 07:00, 13:00 and 19:00 South African time. A run hands Facebook one reel for every free slot of the next 24 hours, and
Facebook publishes them at the right time, so the page keeps going when GitHub's timer does not start. A slot that was missed
today is made up at once, and a run with nothing to do posts nothing. posted.json holds both; an "at" in the future is scheduled.
"""
import argparse
import datetime as dt
import json
import os
import sys
import time
from pathlib import Path

import requests

import check
import make

HERE = Path(__file__).parent
STATE = HERE / "posted.json"
ASIDE = HERE / "aside.json"
SAST = dt.timezone(dt.timedelta(hours=2))
SLOTS = (7, 13, 19)
EARLY = dt.timedelta(minutes=20)
GAP = dt.timedelta(hours=2)
# Not longer: of the reels Facebook held in December 2026, all five up to 41 hours got about 250 views and all three from
# 47 hours got none. Not shorter: one run a day must still reach all three slots.
AHEAD = dt.timedelta(hours=24)
NOTICE = dt.timedelta(minutes=30)  # Facebook wants 10 minutes, and the reel has to be made first
PER_RUN = 7
REPEAT_AFTER = dt.timedelta(days=45)
GRAPH = "https://graph.facebook.com/v24.0"
PAGE_ID = os.environ.get("FB_PAGE_ID", "107465491085378")


def when_posted(posted):
    return [dt.datetime.fromisoformat(p["at"]) for p in posted]


def free(posted, now):
    """The slots within AHEAD that have no reel yet."""
    first = now.astimezone(SAST).replace(minute=0, second=0, microsecond=0)
    hours = [first + dt.timedelta(hours=h) for h in range(1, AHEAD // dt.timedelta(hours=1) + 1)]
    return [h for h in hours if h.hour in SLOTS and h - now >= NOTICE and all(abs(h - t) >= GAP for t in when_posted(posted))]


def due(posted, now):
    """True when fewer reels went up today than the slots that have come round."""
    times = [t for t in when_posted(posted) if t <= now]
    if any(now < t < now + EARLY for t in when_posted(posted)):
        return False  # Facebook is about to publish one
    today = sum(t.astimezone(SAST).date() == (now + EARLY).astimezone(SAST).date() for t in times)
    local = (now + EARLY).astimezone(SAST)
    return today < sum(local.hour >= s for s in SLOTS) and (not times or now - max(times) >= GAP)


def queue(posted, now):
    """Unposted episodes in file order, then the ones longest ago if the bank is empty."""
    last = {p["id"]: dt.datetime.fromisoformat(p["at"]) for p in posted}
    fresh, old = [], []
    for f in sorted((HERE / "episodes").glob("*.json")):
        ep = json.loads(f.read_text(encoding="utf-8"))
        dated, today = "expires" in ep, now.astimezone(SAST).date().isoformat()
        if ep.get("from", today) > today or ep.get("expires", today) < today:
            continue
        if f.stem not in last:
            fresh.append((not dated, f))  # news first, while it is still news
        elif not dated and now - last[f.stem] >= REPEAT_AFTER:
            old.append((last[f.stem], f))
    # The last reel told people what comes next. Keep that promise, even if newer episodes were added since.
    promised = max(posted, key=lambda p: dt.datetime.fromisoformat(p["at"])).get("next") if posted else None
    first = lambda q: sorted((f for _, f in sorted(q)), key=lambda f: f.stem != promised)
    return first(fresh), first(old)


def after_this(path, posted, now):
    """The episode that comes next, and when, for the closing shot."""
    fresh, old = queue(posted, now)
    rest = [f for f in fresh + old if f != path]
    hour = (now + EARLY).astimezone(SAST).hour
    when = "THIS AFTERNOON" if SLOTS[0] <= hour < SLOTS[1] else "TONIGHT" if SLOTS[1] <= hour < SLOTS[2] else "TOMORROW MORNING" if hour >= SLOTS[2] else "THIS MORNING"
    coming = sorted((dt.datetime.fromisoformat(p["at"]), p["id"]) for p in posted if dt.datetime.fromisoformat(p["at"]) > now)
    if coming:  # a missed slot is being made up while the next reels already wait at Facebook
        return HERE / "episodes" / f"{coming[0][1]}.json", when
    return (rest[0] if rest else None), when


def call(method, url, tries=6, **kw):
    """One Facebook call. The key travels in a header, and never reaches the log."""
    headers = {"Authorization": f"OAuth {os.environ['FB_PAGE_TOKEN'].strip()}", **kw.pop("headers", {})}
    r = requests.request(method, url, headers=headers, timeout=300, **kw)
    try:
        body = r.json()
    except ValueError:
        body = {}
    if not r.ok or "error" in body:
        err = body.get("error", {})
        if err.get("code") == 4 and tries and isinstance(kw.get("data", {}), dict):
            time.sleep(120)  # all the shows share one app, and its hourly limit is used up; a file being sent can't be sent again
            return call(method, url, tries=tries - 1, **kw)
        raise RuntimeError(f"Facebook said no ({r.status_code}): {err.get('message', 'no reason given')} [code {err.get('code')}]")
    return body


def use_page_key():
    """Accept the page's own key, or the key of a person who runs the page, and make sure it is the right page."""
    me = call("GET", f"{GRAPH}/me", params={"fields": "id,name"})
    if me["id"] != PAGE_ID:
        try:
            page = call("GET", f"{GRAPH}/{PAGE_ID}", params={"fields": "name,access_token"})
        except RuntimeError as e:
            raise RuntimeError(f"this key cannot open page {PAGE_ID}: {e}") from None
        if "access_token" not in page:
            raise RuntimeError(f"this key has no right to post on page {PAGE_ID}; tick the page when creating it")
        me = page
    print("Page:", me["name"])
    return me.get("access_token")


def days_left():
    """Days until the stored key stops working, or None if it does not expire."""
    key = os.environ["FB_PAGE_TOKEN"].strip()
    ends = call("GET", f"{GRAPH}/debug_token", params={"input_token": key}).get("data", {}).get("expires_at", 0)
    return (ends - time.time()) / 86400 if ends else None


def check_key():
    """Read-only. The result shows on the run's page, without the key."""
    try:
        use_page_key()
        left = days_left()
    except (RuntimeError, requests.RequestException) as e:
        # Only the message: a network error can quote the address, which may hold the key.
        print("::error::The Facebook key does not work: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))
        return
    if left is None:
        print("::notice::The Facebook key works and does not expire.")
    else:
        print(f"::{'warning' if left < 14 else 'notice'}::The Facebook key works for {left:.1f} more days.")


def already_up(caption):
    reels = call("GET", f"{GRAPH}/{PAGE_ID}/video_reels", params={"fields": "id,description", "limit": 15}).get("data", [])
    words = lambda s: "".join(s.split()).lower()  # someone posting by hand may change the spacing
    return next((r["id"] for r in reels if words(r.get("description", "")) == words(caption)), None)


def publish(video, caption, at=None):
    start = call("POST", f"{GRAPH}/{PAGE_ID}/video_reels", data={"upload_phase": "start"})
    vid = start["video_id"]
    with open(video, "rb") as fh:
        call("POST", f"https://rupload.facebook.com/video-upload/v24.0/{vid}", data=fh,
             headers={"offset": "0", "file_size": str(Path(video).stat().st_size), "Content-Type": "application/octet-stream"})
    call("POST", f"{GRAPH}/{PAGE_ID}/video_reels",
         data={"upload_phase": "finish", "video_id": vid, "description": caption,
               **({"video_state": "SCHEDULED", "scheduled_publish_time": int(at.timestamp())} if at else {"video_state": "PUBLISHED"})})
    return vid


def wait_live(vid):
    """Facebook processes a reel after accepting it, and can still refuse it then."""
    status = {}
    for _ in range(30):
        status = call("GET", f"{GRAPH}/{vid}", params={"fields": "status"}).get("status", {})
        if status.get("video_status") == "ready" or status.get("publishing_phase", {}).get("status") == "complete":
            return True
        if status.get("video_status") == "error" or "error" in (status.get("processing_phase", {}).get("status"), status.get("publishing_phase", {}).get("status")):
            raise RuntimeError(f"Facebook refused the reel while processing it: {json.dumps(status)[:400]}")
        time.sleep(10)
    print("Still processing after 5 minutes:", json.dumps(status)[:300])
    return False


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--now", action="store_true", help="post even if no slot is due")
    a.add_argument("--dry-run", action="store_true", help="make the reel, post nothing")
    a.add_argument("--due", action="store_true", help="only say whether a reel is due")
    a.add_argument("--set-aside", action="store_true", help="free the slots of the reels that Facebook still holds")
    a.add_argument("--check-key", action="store_true", help="test the key, post nothing")
    a.add_argument("--out", default="reel.mp4")
    o = a.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    posted = json.loads(STATE.read_text()) if STATE.exists() else []
    if o.check_key:
        check_key()
        return
    if o.set_aside:
        page_key = use_page_key()
        if page_key:
            print(f"::add-mask::{page_key}")
            os.environ["FB_PAGE_TOKEN"] = page_key
        set_aside(posted, now)
        return
    if o.due:
        print("yes" if due(posted, now) or (free(posted, now) and any(queue(posted, now))) else "no")
        return
    if o.dry_run:
        one(posted, o)
        return
    page_key = use_page_key()
    if page_key:
        print(f"::add-mask::{page_key}")
        os.environ["FB_PAGE_TOKEN"] = page_key
    check_published(posted, now)
    if o.now or due(posted, now):
        one(posted, o)
    if o.now:
        return
    for at in free(posted, now)[:PER_RUN]:
        if at - dt.datetime.now(dt.timezone.utc) >= NOTICE:  # else it came too close while the others were being made
            one(posted, o, at)


def set_aside(posted, now):
    """Move the reels Facebook still holds four weeks away, so that their slots can be filled again. Deletes nothing."""
    aside = json.loads(ASIDE.read_text()) if ASIDE.exists() else []
    for n, p in enumerate([p for p in posted if p.get("scheduled") and dt.datetime.fromisoformat(p["at"]) > now + EARLY]):
        later = int((now + dt.timedelta(days=28, hours=n)).timestamp())
        try:
            call("POST", f"{GRAPH}/{p['video']}", data={"scheduled_publish_time": later})
            got = call("GET", f"{GRAPH}/{p['video']}", params={"fields": "published,scheduled_publish_time"})
        except RuntimeError as e:
            print(f"::warning::could not move {p['id']}: {e}")
            continue
        when = got.get("scheduled_publish_time")
        when = int(when) if str(when).isdigit() else dt.datetime.strptime(when, "%Y-%m-%dT%H:%M:%S%z").timestamp() if when else 0
        if got.get("published") is not False or abs(when - later) > 120:
            print(f"::warning::{p['id']} did not move, so it keeps its slot: {json.dumps(got)}")
            continue
        posted.remove(p)
        aside.append({"id": p["id"], "video": p["video"], "at": dt.datetime.fromtimestamp(later, dt.timezone.utc).isoformat()})
        STATE.write_text(json.dumps(posted, indent=1) + "\n")
        ASIDE.write_text(json.dumps(aside, indent=1) + "\n")
        print(f"::notice::moved {p['id']} out of its slot")


def check_published(posted, now):
    """Say so when Facebook did not publish a reel it had accepted for a time that has passed."""
    for p in posted:
        if p.get("scheduled") and dt.datetime.fromisoformat(p["at"]) < now - dt.timedelta(minutes=15):
            phase = call("GET", f"{GRAPH}/{p['video']}", params={"fields": "status"}).get("status", {}).get("publishing_phase", {})
            if phase.get("status") == "complete" and phase.get("publish_status", "published") == "published":
                del p["scheduled"]
                print(f"::notice::Facebook published {p['id']} by itself")
            else:
                print(f"::warning::Facebook has not published {p['id']}: {json.dumps(phase)[:300]}")
    STATE.write_text(json.dumps(posted, indent=1) + "\n")


def one(posted, o, at=None):
    """Make the next episode and post it, now or at a later time."""
    now = at or dt.datetime.now(dt.timezone.utc)
    fresh, old = queue(posted, now)
    print(f"{len(fresh)} new episodes left")
    if o.dry_run:  # test the whole studio, so pass over videos that are already finished
        fresh = [f for f in fresh if "ready" not in json.loads(f.read_text(encoding="utf-8"))]
    for path in fresh + old:
        try:
            after, when = after_this(path, posted, now)
            ep = make.make(path, o.out, after=after, when=when)
            break
        except Exception as e:  # one broken episode must not stop the page
            print(f"::warning::skipped {path.name}: {e}")
    else:
        sys.exit("No episode could be made. Add new files to big3yard/episodes.")
    if o.dry_run:
        return
    vid = already_up(ep["caption"]) if path in fresh else None
    extra = {"next": after.stem} if after and "ready" not in ep else {}
    if vid:
        print("This one is already on the page, so it is only being recorded.")
        now = dt.datetime.now(dt.timezone.utc)
    else:
        vid = publish(o.out, ep["caption"], at)
        if at:
            extra["scheduled"] = True
    # Record it before waiting: from here a second attempt would be a double post.
    posted.append({"id": ep["id"], "at": now.astimezone(dt.timezone.utc).isoformat(timespec="seconds"), "video": vid, **extra})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(vid)
    print(f"::notice::{f'Scheduled for {at:%a %d %b %H:%M}' if at else 'Posted'} {ep['id']}: https://www.facebook.com/reel/{vid}" + ("" if live else " (still processing)"))


if __name__ == "__main__":
    main()
