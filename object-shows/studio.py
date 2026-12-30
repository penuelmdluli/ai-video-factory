"""Talk to Facebook through iVideo Studio, where the keys of these pages are stored.

Run: python studio.py check, or python studio.py latest for the newest reels and their views. The studio knows this job by the signed identity GitHub gives to its workflow, so there is no
password anywhere, and a page key never comes here. The other end is src/app/api/cartoon-pages/route.ts in genesis-studio.
"""
import os
import sys
from pathlib import Path

import requests

URL = "https://ivideostudio.ai/api/cartoon-pages"
AUDIENCE = "ivideostudio-cartoon-pages"


def identity():
    r = requests.get(os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"] + f"&audience={AUDIENCE}", timeout=30,
                     headers={"Authorization": f"Bearer {os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']}"})
    r.raise_for_status()
    return r.json()["value"]


def call(page, action, file=None, **fields):
    files = {k: (None, str(v)) for k, v in dict(page=page, action=action, **fields).items()}
    if file:
        files["file"] = (Path(file).name, Path(file).read_bytes())
    r = requests.post(URL, files=files, headers={"Authorization": f"Bearer {identity()}"}, timeout=300)
    try:
        body = r.json()
    except ValueError:
        body = {}
    if not r.ok or "error" in body:
        raise RuntimeError(body.get("error") or f"iVideo Studio answered {r.status_code}")
    return body


if __name__ == "__main__":
    for page in sys.argv[2:] or sorted(d.name for d in (Path(__file__).parent / "shows").iterdir()):
        try:
            if sys.argv[1] == "latest":
                talk = {r["id"]: r["comments"]["summary"]["total_count"] for r in call(page, "comments").get("data", []) if "comments" in r}
                for r in call(page, "latest").get("data", []):
                    print(f"::notice::{page} {r['created_time'][:16]} {r.get('views', '?')} views, {talk.get(r['id'], '?')} comments {r['id']}: {' '.join(r.get('description', '').split())[:60]}")
                    if not r.get("views"):
                        print(f"::notice::{page} {r['id']} status: " + str(call(page, "status", video=r["id"]).get("status")))
                continue
            me = call(page, "check")
            print(f"::notice::{page}: the key works for {me['name']} ({me['followers_count']} followers)")
        except (RuntimeError, requests.RequestException) as e:
            # Only our own wording: a network error can quote anything.
            print(f"::error::{page}: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))
