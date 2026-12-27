"""Give a page its show's pictures and text. Run: python page.py phone

Saves the old pictures and text in shows/<show>/backup/ first, once, so that they can be put back. The name is changed by hand
in the Facebook app.
"""
import json
import sys
from pathlib import Path

import requests

import studio

HERE = Path(__file__).parent


def backup(show, folder):
    if (folder / "page.json").exists():
        return
    info = studio.call(show, "info")
    folder.mkdir(exist_ok=True)
    for name, url in (("profile", (info.pop("picture", None) or {}).get("url")), ("cover", (info.get("cover") or {}).get("source"))):
        if url:
            r = requests.get(url, timeout=60)
            r.raise_for_status()
            (folder / f"{name}.jpg").write_bytes(r.content)
    # Written last: this file means that the whole backup is there.
    (folder / "page.json").write_text(json.dumps(info, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"::notice::{show}: the old pictures and text are saved")


def main(show):
    folder = HERE / "shows" / show
    text = json.loads((folder / "show.json").read_text(encoding="utf-8"))
    try:
        backup(show, folder / "backup")
    except (RuntimeError, requests.RequestException) as e:
        # Only our own wording: a network error can quote anything. Without a backup nothing is changed.
        sys.exit(f"::error::{show}: nothing was changed: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))
    for what, kw in (("picture", {"file": folder / "branding/profile.png"}), ("cover", {"file": folder / "branding/cover.png"}),
                     ("text", {"about": text["about"], "description": text["description"]})):
        try:
            studio.call(show, what, **kw)
            print(f"::notice::{show} {what}: done")
        except (RuntimeError, requests.RequestException) as e:
            print(f"::warning::{show} {what}: " + (str(e) if isinstance(e, RuntimeError) else type(e).__name__))


if __name__ == "__main__":
    main(sys.argv[1])
