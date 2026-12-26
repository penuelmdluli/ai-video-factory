"""Look at the page Sabelo picked, Beast Mode Academy, before anything is posted there. Read-only.

Uses the page key that is already in this repository's code, as Sabelo asked. The key is masked and never printed.
"""
import datetime as dt
import os
import re

import requests

import run

PAGE = "103551448238854"
code = (run.HERE.parent / "verify_uploads.py").read_text(encoding="utf-8")
key = re.search(PAGE + r'".*?"(EAA\w+)"', code, re.S).group(1)
print(f"::add-mask::{key}")
os.environ["FB_PAGE_TOKEN"] = key


def look(label, path, **params):
    try:
        got = run.call("GET", f"{run.GRAPH}/{path}", params=params)
    except (RuntimeError, requests.RequestException) as e:
        print(f"::notice::{label}: no answer. {e if isinstance(e, RuntimeError) else type(e).__name__}")
        return {}
    return got


me = look("Page", "me", fields="id,name,followers_count")
print(f"::notice::Page: right page {me.get('id') == PAGE}, name {me.get('name')}, followers {me.get('followers_count')}")
info = look("Rights", "debug_token", input_token=key).get("data", {})
ends = info.get("expires_at")
print(f"::notice::Rights: may post {'pages_manage_posts' in info.get('scopes', [])}, ends {dt.date.fromtimestamp(ends) if ends else 'never' if ends == 0 else 'unknown'}")
posts = look("Posts", f"{PAGE}/posts", fields="created_time", limit=10).get("data", [])
print("::notice::Latest posts: " + (", ".join(p["created_time"][:16] for p in posts) or "none"))
