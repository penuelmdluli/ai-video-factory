"""Give the Facebook page its Wild News pictures and text. Run: python page.py

Saves the old pictures and text in backup/ first, once, so that they can be put back. The name is changed by hand in the
Facebook app. Uses the page's key from FB_PAGE_TOKEN.
"""
import json
import sys
from pathlib import Path

import requests

import run

HERE = Path(__file__).parent
BACKUP = HERE / "backup"
PAGE = f"{run.GRAPH}/{run.PAGE_ID}"
ABOUT = "True animal facts. Very bad interviews. Cartoon news with Scoop the meerkat and Leo, the lion with the camera."
DESCRIPTION = ("Scoop the meerkat interviews a different animal in every episode, and every episode is built on one true fact. "
               "Leo the lion films it and usually ruins it. Wild News with Scoop is an original cartoon.")


def note(text):
    print("::notice::" + " ".join(str(text).split()))


def backup():
    if (BACKUP / "page.json").exists():
        return
    info = run.call("GET", PAGE, params={"fields": "id,name,about,description,category,website,cover{source,id}"})
    picture = run.call("GET", f"{PAGE}/picture", params={"redirect": "false", "width": 1080, "height": 1080})
    BACKUP.mkdir(exist_ok=True)
    for name, url in (("profile", picture["data"]["url"]), ("cover", (info.get("cover") or {}).get("source"))):
        if url:
            r = requests.get(url, timeout=60)
            r.raise_for_status()
            (BACKUP / f"{name}.jpg").write_bytes(r.content)
    # Written last: this file means that the whole backup is there.
    (BACKUP / "page.json").write_text(json.dumps(info, indent=1, ensure_ascii=False), encoding="utf-8")
    note("The old pictures and text are saved")


def attempt(what, url, **kw):
    try:
        out = run.call("POST", url, **kw)
        note(f"{what}: done")
        return out
    except RuntimeError as e:
        print(f"::warning::{what}: {e}")


def brand():
    with open(HERE / "branding/profile.png", "rb") as f:
        attempt("Profile picture", f"{PAGE}/picture", files={"source": f})
    with open(HERE / "branding/cover.png", "rb") as f:
        photo = attempt("Cover upload", f"{PAGE}/photos", data={"published": "false"}, files={"source": f})
    if photo:
        attempt("Cover picture", PAGE, data={"cover": photo["id"]})
    attempt("About text", PAGE, data={"about": ABOUT})
    attempt("Description", PAGE, data={"description": DESCRIPTION})


if __name__ == "__main__":
    try:
        key = run.use_page_key()
        if key:
            print(f"::add-mask::{key}")
            run.os.environ["FB_PAGE_TOKEN"] = key
        backup()
    except (RuntimeError, requests.RequestException) as e:
        # Only the message: a network error can quote the address. Without a backup nothing is changed.
        sys.exit("::error::Nothing was changed: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))
    brand()
