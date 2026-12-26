"""Which of the Facebook keys Sabelo already has still work, and for which page? Read-only; keys are masked and never printed."""
import os
import re

import requests

import run

code = set(re.findall(r'"(EAA\w{100,})"', (run.HERE.parent / "verify_uploads.py").read_text(encoding="utf-8")))
alive = 0
for key in code:
    print(f"::add-mask::{key}")
for name, key in [("in the code", k) for k in code] + [(n[4:], os.environ[n].strip()) for n in sorted(os.environ) if n.startswith("TRY_")]:
    os.environ["FB_PAGE_TOKEN"] = key
    try:
        me = run.call("GET", f"{run.GRAPH}/me", params={"fields": "id,name,followers_count"})
        posts = run.call("GET", f"{run.GRAPH}/{me['id']}/posts", params={"fields": "created_time", "limit": 3}).get("data", [])
        alive += name == "in the code"
        text = f"works, page {me.get('name')} ({me['id']}), {me.get('followers_count')} followers, last posts {[p['created_time'][:10] for p in posts]}"
    except (RuntimeError, requests.RequestException) as e:
        text = "does not work: " + (str(e)[:160] if isinstance(e, RuntimeError) else type(e).__name__)
    if name != "in the code":
        print(f"::notice::{name}: {text}")
print(f"::notice::Keys in the code: {alive} of {len(code)} work")
