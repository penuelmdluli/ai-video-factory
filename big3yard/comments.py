"""Collect fans' comments on the latest reels, so that replies can be drafted. Reads only, posts nothing.

This repository's logs are public, so the comments are printed encrypted (comments-cert.pem). Only the holder of the
matching private key can read them:  openssl cms -decrypt -inform PEM -in block.txt -inkey comments-key.pem
"""
import json
import subprocess
from pathlib import Path

import run

HERE = Path(__file__).parent


def main():
    page_key = run.use_page_key()
    if page_key:
        print(f"::add-mask::{page_key}")
        run.os.environ["FB_PAGE_TOKEN"] = page_key
    stats = run.call("GET", f"{run.GRAPH}/{run.PAGE_ID}/video_reels", params={"fields": "id,views,created_time,description", "limit": 25}).get("data", [])
    for r in stats:
        print("VIEWS", r["id"], r.get("created_time", "")[:16], r.get("views"), " ".join((r.get("description") or "").split())[:50])
    found, total = [], 0
    for reel in [p for p in json.loads(run.STATE.read_text()) if run.dt.datetime.fromisoformat(p["at"]) <= run.dt.datetime.now(run.dt.timezone.utc)][-12:]:
        got = run.call("GET", f"{run.GRAPH}/{reel['video']}/comments",
                       params={"fields": "id,message,created_time,like_count,comment_count,from{name},permalink_url", "limit": 50, "order": "reverse_chronological", "summary": "true"})
        total += got.get("summary", {}).get("total_count", 0)
        found += [{"reel": reel["id"], "video": reel["video"], **c} for c in got.get("data", [])]
    named = sum("from" in c for c in found)
    print(f"{len(found)} comments on the latest reels, {named} with a name; Facebook counts {total}")
    # Is something else posting on this page? Ours all carry the three club tags.
    latest = run.call("GET", f"{run.GRAPH}/{run.PAGE_ID}/posts", params={"fields": "created_time,status_type,message", "limit": 8}).get("data", [])
    now = run.dt.datetime.now(run.dt.timezone.utc)
    run.check_published(json.loads(run.STATE.read_text()), now)
    print("On the page:", ", ".join(p["created_time"][:16] for p in latest))
    for p in latest:
        text = " ".join((p.get("message") or "").split())
        if p.get("status_type") == "added_video" and "#KaizerChiefs" not in text:
            print("NOT OURS:", p["created_time"], text[:80])
    out = subprocess.run(["openssl", "cms", "-encrypt", "-aes256", "-outform", "PEM", str(HERE / "comments-cert.pem")],
                         input=json.dumps(found, ensure_ascii=False).encode(), capture_output=True, check=True)
    print(out.stdout.decode())


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, run.requests.RequestException) as e:
        # Only the message: a network error can quote the address. Comments must never stop the posting.
        print("::warning::Could not read the comments: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))
