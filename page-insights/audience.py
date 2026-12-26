"""Where each page's followers and viewers are. GET calls only; the result is printed encrypted, like insights.py."""
import gzip
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "big3yard"))
import run as fb  # noqa: E402

G, now, out = fb.GRAPH, int(time.time()), {}


def get(path, **params):
    try:
        return fb.call("GET", f"{G}/{path}", params=params)
    except (RuntimeError, fb.requests.RequestException) as e:
        return {"error": str(e) if isinstance(e, RuntimeError) else type(e).__name__}


for name in ("KEY_NEWS", "KEY_YARD", "KEY_TAXI", "KEY_PAWS"):
    os.environ["FB_PAGE_TOKEN"] = os.environ.get(name, "")
    me = get("me", fields="id,name,followers_count")
    if "id" not in me:
        out[name] = me
        continue
    P, span = me["id"], {"since": now - 28 * 86400, "until": now}
    jobs = {
        "country": (f"{P}/insights", {"metric": "page_follows_country", "period": "day"}),
        "views": (f"{P}/insights", {"metric": "page_media_view", "period": "day", **span}),
        "reels": (f"{P}/video_reels", {"fields": "id,description,created_time,views,length", "limit": 40}),
        "view_country": (f"{P}/insights", {"metric": "page_media_view", "breakdown": "country", "period": "day", **span}),
    }
    with ThreadPoolExecutor(4) as pool:
        got = dict(zip(jobs, pool.map(lambda j: get(j[0], **j[1]), jobs.values())))
    ids = [r["id"] for r in got["reels"].get("data", [])]
    if name == "KEY_NEWS":
        with ThreadPoolExecutor(6) as pool:
            got["by_country"] = list(pool.map(lambda i: get(f"{i}/video_insights", metric="post_video_view_time_by_country_id"), ids[:20]))
            got["by_region"] = list(pool.map(lambda i: get(f"{i}/video_insights", metric="post_video_view_time_by_region_id"), ids[:20]))
    out[name] = {"me": me, **got}
enc = subprocess.run(["openssl", "cms", "-encrypt", "-binary", "-aes256", "-outform", "PEM", str(ROOT / "big3yard/comments-cert.pem")],
                     input=gzip.compress(json.dumps(out, ensure_ascii=False).encode()), capture_output=True, check=True)
print(enc.stdout.decode())
