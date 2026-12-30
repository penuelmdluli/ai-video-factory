"""Fill the coming days of the page. Runs from .github/workflows/gogos-house-daily.yml.

Most followers are in the US, so the slots are 12:00, 18:00 and 23:00 UTC: 7am, 1pm and 6pm in New York,
14:00, 20:00 and 01:00 in South Africa. A run hands Facebook one reel for every free slot of the
next hours (AHEAD), and Facebook publishes them by itself, because GitHub's timer can stay silent for a whole day. posted.json lists them
all, future ones too, so no episode goes out twice. A slot that was missed is made up at once.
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
SLOTS = (12, 18, 23)  # UTC
NEW_DAY = 4  # UTC. GitHub can be hours late, so a run after midnight still makes up the evening slot (until 11pm in New York).
EARLY = dt.timedelta(minutes=20)
GAP = dt.timedelta(hours=2)
REPEAT_AFTER = dt.timedelta(days=45)
AHEAD = dt.timedelta(hours=14)  # Never days: reels Facebook held for 41 hours or more got 0 to 6 views, the others about 230 (tested 30 Dec 2026).
NOTICE = dt.timedelta(minutes=30)  # Facebook wants 10 minutes, and the reel has to be made first
GRAPH = "https://graph.facebook.com/v24.0"
PAGE_ID = os.environ.get("FB_PAGE_ID", "100919755007786")


def due(posted, now):
    """True when fewer reels went up today than the slots that have come round."""
    times = [t for p in posted if (t := dt.datetime.fromisoformat(p["at"])) <= now + EARLY]  # a reel Facebook will publish in a few minutes counts
    shifted = lambda t: t.astimezone(dt.timezone.utc) - dt.timedelta(hours=NEW_DAY)
    clock = shifted(now + EARLY)
    today = sum(shifted(t).date() == clock.date() for t in times)
    return today < sum(clock.hour >= s - NEW_DAY for s in SLOTS) and (not times or now - max(times) >= GAP)


def free(posted, now):
    """The slots of the next days that have no reel yet."""
    times = [dt.datetime.fromisoformat(p["at"]) for p in posted]
    first = now.astimezone(dt.timezone.utc).replace(minute=0, second=0, microsecond=0)
    hours = [first + dt.timedelta(hours=h) for h in range(1, AHEAD // dt.timedelta(hours=1) + 1)]
    return [h for h in hours if h.hour in SLOTS and h - now >= NOTICE and all(abs(h - t) >= GAP for t in times)]


def queue(posted, now):
    """Unposted episodes in file order, then the ones longest ago if the bank is empty."""
    last = {p["id"]: dt.datetime.fromisoformat(p["at"]) for p in posted}
    fresh, old = [], []
    for f in sorted((HERE / "episodes").glob("*.json")):
        ep = json.loads(f.read_text(encoding="utf-8"))
        dated, today = "expires" in ep, now.astimezone(dt.timezone.utc).date().isoformat()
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


def after_this(path, posted, now):
    """The episode that comes next, for the closing shot."""
    fresh, old = queue(posted, now)
    rest = [f for f in fresh + old if f != path]
    return rest[0] if rest else None


LIMIT = (4, 17, 32, 613)  # Facebook's codes for "too many calls". All the shows share one app and its limit.
WAITS = [300] * 6  # seconds between tries, half an hour in one run; after that the next run tries again


def call(method, url, patient=True, **kw):
    """One Facebook call, tried again when Facebook refuses it for its call limit."""
    while True:
        try:
            return call_once(method, url, **kw)
        except RuntimeError as e:
            if not (patient and WAITS and any(f"[code {c}]" in str(e) for c in LIMIT)):
                raise
            print("::notice::Facebook's call limit is reached. Trying again in 5 minutes.")
            time.sleep(WAITS.pop())
            if hasattr(kw.get("data"), "seek"):
                kw["data"].seek(0)


def call_once(method, url, **kw):
    """The key travels in a header, and never reaches the log."""
    headers = {"Authorization": f"OAuth {os.environ['FB_PAGE_TOKEN'].strip()}", **kw.pop("headers", {})}
    r = requests.request(method, url, headers=headers, timeout=300, **kw)
    try:
        body = r.json()
    except ValueError:
        body = {}
    if not r.ok or "error" in body:
        err = body.get("error", {})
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
    WAITS.clear()  # only a check: it does not wait for the call limit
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
    reels = call("GET", f"{GRAPH}/{PAGE_ID}/video_reels", params={"fields": "id,description,published", "limit": 50}).get("data", [])
    words = lambda s: "".join(s.split()).lower()  # someone posting by hand may change the spacing
    return next((r["id"] for r in reels if r.get("published", True) and words(r.get("description", "")) == words(caption)), None)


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
    for n in range(30):
        try:
            status = call("GET", f"{GRAPH}/{vid}", params={"fields": "status"}).get("status", {})
        except RuntimeError as e:  # a reel that was accepted a second ago can be unknown for a while
            if "does not exist" not in str(e) or n == 29:
                raise
        if status.get("video_status") == "ready" or status.get("publishing_phase", {}).get("status") == "complete":
            return True
        if status.get("video_status") == "error" or "error" in (status.get("processing_phase", {}).get("status"), status.get("publishing_phase", {}).get("status")):
            raise RuntimeError(f"Facebook refused the reel while processing it: {json.dumps(status)[:400]}")
        time.sleep(10)
    print("Still processing after 5 minutes:", json.dumps(status)[:300])
    return False


def lost(posted, now):
    """The coming reels that Facebook does not know any more. Each is asked for three times before it counts as lost."""
    gone = [p for p in posted if dt.datetime.fromisoformat(p["at"]) > now]
    for n in range(3):
        missing = []
        for p in gone:
            try:
                call("GET", f"{GRAPH}/{p['video']}", patient=False, params={"fields": "status"})
            except RuntimeError as e:
                if "does not exist" in str(e):
                    missing.append(p)
        gone = missing
        if gone and n < 2:
            time.sleep(20)
    return gone


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--now", action="store_true", help="post the next one, whatever is due")
    a.add_argument("--dry-run", action="store_true", help="make the reel, post nothing")
    a.add_argument("--due", action="store_true", help="only say whether there is a reel to post or to schedule")
    a.add_argument("--check-key", action="store_true", help="test the key, post nothing")
    a.add_argument("--out", default="reel.mp4")
    o = a.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    posted = json.loads(STATE.read_text()) if STATE.exists() else []
    if o.check_key:
        check_key()
        return
    if o.due:
        print("yes" if due(posted, now) or free(posted, now) and any(queue(posted, now)) else "no")
        return
    if not o.dry_run:
        page_key = use_page_key()
        if page_key:
            print(f"::add-mask::{page_key}")
            os.environ["FB_PAGE_TOKEN"] = page_key
    if not o.now and not o.dry_run:
        for p in lost(posted, now):
            print(f"::warning::Facebook lost {p['id']}, planned for {p['at']}. Its slot is filled again.")
            posted.remove(p)
            STATE.write_text(json.dumps(posted, indent=1) + "\n")
    if o.now or o.dry_run or due(posted, now):
        if not one(posted, o):
            sys.exit("No episode could be made. Add new files to gogos-house/episodes.")
    if o.now or o.dry_run:
        return
    for at in free(posted, now):
        if at - dt.datetime.now(dt.timezone.utc) < NOTICE:
            continue  # it came too close while the others were being made; the next run posts it late
        if not one(posted, o, at):
            print(f"::warning::No new episode for {at:%a %d %b %H:%M} UTC and later. Add new files to gogos-house/episodes.")
            break


def one(posted, o, at=None):
    """Make the next episode and post it, now or at a later time. False when there is none left."""
    now = at or dt.datetime.now(dt.timezone.utc)
    fresh, old = queue(posted, now)
    print(f"{len(fresh)} new episodes left")
    for path in fresh + old:
        try:
            after = after_this(path, posted, now)
            ep = make.make(path, o.out, after=after)
            break
        except Exception as e:  # one broken episode must not stop the page
            print(f"::warning::skipped {path.name}: {e}")
    else:
        return False
    if o.dry_run:
        return True
    vid = already_up(ep["caption"]) if path in fresh else None
    if vid:
        print("This one is already on the page, so it is only being recorded.")
        now = dt.datetime.now(dt.timezone.utc)
    else:
        vid = publish(o.out, ep["caption"], at)
    # Record it before waiting: from here a second attempt would be a double post.
    teased = {"next": after.stem} if after else {}
    posted.append({"id": ep["id"], "at": now.isoformat(timespec="seconds"), "video": vid, **teased})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(vid)
    print(f"::notice::{'Scheduled' if at else 'Posted'} {ep['id']}: https://www.facebook.com/reel/{vid}"
          + (f" for {at:%a %d %b %H:%M} UTC" if at else "") + ("" if live else " (still processing)"))
    return True


if __name__ == "__main__":
    main()
