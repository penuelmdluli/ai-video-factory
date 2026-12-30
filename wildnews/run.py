"""Fill the page's coming slots. Runs from .github/workflows/wildnews.yml.

Slots are 09:00, 14:00 and 18:00 South African time: most followers are in South Asia, 3.5 hours ahead. A run hands Facebook one
reel for every free slot of the next 24 hours, and Facebook publishes them by itself at the right time. So one run a day is enough
to keep the page going when GitHub's timer does not start. A slot that was missed today is made up at once.

Not further ahead: the first reels handed over 48 to 67 hours early got 0 to 10 views, those up to 43 hours early about 220, and
two other shows saw much the same (December 2026, cause not proven). A reel that was handed over too early is replaced by a fresh copy.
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
SAST = dt.timezone(dt.timedelta(hours=2))
SLOTS = (9, 14, 18)
EARLY = dt.timedelta(minutes=20)
GAP = dt.timedelta(hours=2)
AHEAD = dt.timedelta(hours=24)  # the daily backup run at 09:19 alone must reach the next 09:00
NOTICE = dt.timedelta(minutes=30)  # Facebook wants 10 minutes, and the reel has to be made first
NO_SWAPS_BEFORE = dt.datetime(2026, 12, 30, 11, tzinfo=dt.timezone.utc)  # Facebook's call limit is shared: other shows had empty slots
REPEAT_AFTER = dt.timedelta(days=45)
GRAPH = "https://graph.facebook.com/v24.0"
PAGE_ID = os.environ.get("FB_PAGE_ID", "112465853843545")


def due(posted, now):
    """True when fewer reels went up today than the slots that have come round."""
    times = [t for p in posted if (t := dt.datetime.fromisoformat(p["at"])) <= now + EARLY]  # a planned one for this slot counts
    today = sum(t.astimezone(SAST).date() == (now + EARLY).astimezone(SAST).date() for t in times)
    local = (now + EARLY).astimezone(SAST)
    return today < sum(local.hour >= s for s in SLOTS) and (not times or now - max(times) >= GAP)


def free(posted, now):
    """The slots within AHEAD that have no reel yet."""
    times = [dt.datetime.fromisoformat(p["at"]) for p in posted]
    first = now.astimezone(SAST).replace(minute=0, second=0, microsecond=0)
    hours = [first + dt.timedelta(hours=h) for h in range(1, AHEAD // dt.timedelta(hours=1) + 1)]
    return [h for h in hours if h.hour in SLOTS and h - now >= NOTICE and all(abs(h - t) >= GAP for t in times)]


def too_early(posted, now):
    """Planned reels that come out soon but were handed over long before AHEAD. Ones without "handed" are from before 30 December."""
    if now < NO_SWAPS_BEFORE:
        return []
    old = dt.datetime.min.replace(tzinfo=dt.timezone.utc)
    handed = lambda p: dt.datetime.fromisoformat(p["handed"]) if "handed" in p else old
    return [p for p in posted if p.get("planned") and NOTICE <= (at := dt.datetime.fromisoformat(p["at"])) - now <= AHEAD
            and at - handed(p) > AHEAD + dt.timedelta(hours=1)]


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
    promised = posted[-1].get("next") if posted else None
    first = lambda q: sorted((f for _, f in sorted(q)), key=lambda f: f.stem != promised)
    return first(fresh), first(old)


def after_this(path, posted, now):
    """The episode that comes next, for the closing shot."""
    fresh, old = queue(posted, now)
    return next((f for f in fresh + old if f != path), None)


def call(method, url, **kw):
    """One Facebook call. The key travels in a header, and never reaches the log."""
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


def not_out(posted, now):
    """Reels whose time came in the last two days but that Facebook has not published."""
    since = [p for p in posted if p.get("planned") and dt.timedelta(minutes=15) < now - dt.datetime.fromisoformat(p["at"]) < dt.timedelta(days=2)]
    seen = {p["id"]: call("GET", f"{GRAPH}/{p['video']}", params={"fields": "published,views,status"}) for p in since}
    for name, v in seen.items():
        print(f"::notice::{name}: published {v.get('published')}, {v.get('views')} views, {v.get('status', {}).get('publishing_phase')}")
    return [name for name, v in seen.items() if not v.get("published")]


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
    a.add_argument("--due", action="store_true", help="only say whether there is a reel to post or to schedule")
    a.add_argument("--check-key", action="store_true", help="test the key, post nothing")
    a.add_argument("--out", default="reel.mp4")
    o = a.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    history = lambda: json.loads(STATE.read_text()) if STATE.exists() else []
    if o.check_key:
        check_key()
        try:
            for name in not_out(history(), now):
                print(f"::warning::{name} was handed over in advance, but Facebook has not published it")
        except (RuntimeError, requests.RequestException) as e:
            print("::warning::Could not check the reels handed over in advance: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))
        return
    if o.due:
        print("yes" if due(history(), now) or too_early(history(), now) or (free(history(), now) and any(queue(history(), now))) else "no")
        return
    if not o.dry_run:
        page_key = use_page_key()
        if page_key:
            print(f"::add-mask::{page_key}")
            os.environ["FB_PAGE_TOKEN"] = page_key
    if o.now or o.dry_run or due(history(), now):
        if not one(history(), o):
            sys.exit("No episode could be made. Add new files to wildnews/episodes.")
    if o.now or o.dry_run:
        return
    for p in too_early(history(), now):
        hand_over_again(history(), p["id"], o)
    for at in free(history(), now):
        if at - dt.datetime.now(dt.timezone.utc) < NOTICE:
            continue  # it came too close while the others were being made; the next run posts it late
        if not one(history(), o, at):
            print(f"::warning::no new episode for {at:%a %d %b %H:%M} and later")
            break


def hand_over_again(posted, name, o):
    """Swap a waiting reel for a fresh copy in the same slot. If anything is unclear, the waiting one stays and comes out."""
    i = next(i for i, p in enumerate(posted) if p["id"] == name)
    p, folder = posted[i], HERE / "episodes"
    at = dt.datetime.fromisoformat(p["at"])
    try:
        ep = make.make(folder / f"{name}.json", o.out, after=folder / f"{p['next']}.json" if "next" in p else None)
        waiting = call("GET", f"{GRAPH}/{p['video']}", params={"fields": "published"}).get("published") is False
        if not waiting or at - dt.datetime.now(dt.timezone.utc) < NOTICE:
            print(f"{name} is out already or too close, so it stays")
            return
        call("DELETE", f"{GRAPH}/{p['video']}")
    except Exception as e:
        print(f"::warning::{name} was not replaced: {e if isinstance(e, RuntimeError) else type(e).__name__}")
        return
    # Its slot is free from here, so if the new copy fails, the next run fills the slot.
    del posted[i]
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    vid = publish(o.out, ep["caption"], at)
    posted.insert(i, {**p, "video": vid, "handed": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(vid)
    print(f"::notice::Handed over again {name}: https://www.facebook.com/reel/{vid} for {at.astimezone(SAST):%a %d %b %H:%M}" + ("" if live else " (still processing)"))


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
    planned = {}
    if vid:
        print("This one is already on the page, so it is only being recorded.")
        now = dt.datetime.now(dt.timezone.utc)
    else:
        vid = publish(o.out, ep["caption"], at)
        planned = {"planned": True, "handed": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")} if at else {}
    # Record it before waiting: from here a second attempt would be a double post.
    teased = {"next": after.stem} if after else {}
    posted.append({"id": ep["id"], "at": now.astimezone(dt.timezone.utc).isoformat(timespec="seconds"), "video": vid, **planned, **teased})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(vid)
    print(f"::notice::{'Scheduled' if planned else 'Posted'} {ep['id']}: https://www.facebook.com/reel/{vid}"
          + (f" for {at:%a %d %b %H:%M}" if planned else "") + ("" if live else " (still processing)"))
    return True


if __name__ == "__main__":
    main()
