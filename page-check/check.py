"""Which pages do our saved keys open? Reads only: names, followers, latest posts. Posts and changes nothing."""
import json
import os

import requests

G = "https://graph.facebook.com/v21.0"

r = requests.post("https://ivideostudio.ai/api/admin/post-reel", json={"check": True},
                  headers={"x-cron-secret": os.environ.get("CRON_SECRET", "")}, timeout=60)
print("studio", r.status_code)
if r.ok:
    for p in r.json()["pages"]:
        print("::notice::studio " + json.dumps(p))
else:
    print(f"::warning::studio check answered {r.status_code}")

for name, key in sorted(os.environ.items()):
    if not name.startswith("K_"):
        continue
    if not key:
        print(f"::notice::{name} not saved on GitHub")
        continue
    d = requests.get(f"{G}/me", params={"fields": "id,name,followers_count", "access_token": key}, timeout=30).json()
    print(f"::notice::{name} " + json.dumps(d if "id" in d else {"dead": d.get("error", {}).get("code")}))
