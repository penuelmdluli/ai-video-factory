"""Post the next episode if one is due. Runs from .github/workflows/big3yard.yml.

Slots are 07:00, 13:00 and 19:00 South African time. Every run asks "how many should be up by now, and how many are?",
so a run that GitHub starts late, skips or that fails is made up by the next one, and an extra run posts nothing.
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
SLOTS = (7, 13, 19)
EARLY = dt.timedelta(minutes=20)
GAP = dt.timedelta(hours=2)
REPEAT_AFTER = dt.timedelta(days=45)
GRAPH = "https://graph.facebook.com/v24.0"
PAGE_ID = os.environ.get("FB_PAGE_ID", "107465491085378")


def due(posted, now):
    """True when fewer reels went up today than the slots that have come round."""
    times = [dt.datetime.fromisoformat(p["at"]) for p in posted]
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
    promised = posted[-1].get("next") if posted else None
    first = lambda q: sorted((f for _, f in sorted(q)), key=lambda f: f.stem != promised)
    return first(fresh), first(old)


def after_this(path, posted, now):
    """The episode that comes next, and when, for the closing shot."""
    fresh, old = queue(posted, now)
    rest = [f for f in fresh + old if f != path]
    hour = (now + EARLY).astimezone(SAST).hour
    when = "THIS AFTERNOON" if SLOTS[0] <= hour < SLOTS[1] else "TONIGHT" if SLOTS[1] <= hour < SLOTS[2] else "TOMORROW MORNING" if hour >= SLOTS[2] else "THIS MORNING"
    return (rest[0] if rest else None), when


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


def publish(video, caption):
    start = call("POST", f"{GRAPH}/{PAGE_ID}/video_reels", data={"upload_phase": "start"})
    vid = start["video_id"]
    with open(video, "rb") as fh:
        call("POST", f"https://rupload.facebook.com/video-upload/v24.0/{vid}", data=fh,
             headers={"offset": "0", "file_size": str(Path(video).stat().st_size), "Content-Type": "application/octet-stream"})
    call("POST", f"{GRAPH}/{PAGE_ID}/video_reels",
         data={"upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED", "description": caption})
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
    a.add_argument("--check-key", action="store_true", help="test the key, post nothing")
    a.add_argument("--out", default="reel.mp4")
    o = a.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    posted = json.loads(STATE.read_text()) if STATE.exists() else []
    if o.check_key:
        check_key()
        return
    if o.due:
        print("yes" if due(posted, now) else "no")
        return
    if not (o.now or o.dry_run or due(posted, now)):
        print("Nothing is due.")
        return
    fresh, old = queue(posted, now)
    print(f"{len(fresh)} new episodes left")
    if o.dry_run:  # test the whole studio, so pass over videos that are already finished
        fresh = [f for f in fresh if "ready" not in json.loads(f.read_text(encoding="utf-8"))]
    if not o.dry_run:
        page_key = use_page_key()
        if page_key:
            print(f"::add-mask::{page_key}")
            os.environ["FB_PAGE_TOKEN"] = page_key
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
    live = True
    if vid:
        print("This one is already on the page, so it is only being recorded.")
    else:
        vid = publish(o.out, ep["caption"])
    # Record it before waiting: from here a second attempt would be a double post.
    teased = {"next": after.stem} if after and "ready" not in ep else {}
    posted.append({"id": ep["id"], "at": now.isoformat(timespec="seconds"), "video": vid, **teased})
    STATE.write_text(json.dumps(posted, indent=1) + "\n")
    live = wait_live(vid)
    print(f"Posted {ep['id']}: https://www.facebook.com/reel/{vid}" + ("" if live else " (still processing)"))


if __name__ == "__main__":
    main()
