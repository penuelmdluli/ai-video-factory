"""Which pages do our saved keys open? Reads only: names, followers, latest posts. Posts and changes nothing."""
import json
import os

import requests

G = "https://graph.facebook.com/v21.0"

secret = os.environ.get("CRON_SECRET", "")
print("::notice::CRON_SECRET is " + ("saved" if secret else "NOT saved"))
# The two addresses this repo's own content engine and iVideo Studio run on.
for site in ("https://ivideostudio.ai", "https://genesis-studio-hazel.vercel.app") if secret else ():
    r = requests.post(site + "/api/admin/post-reel", json={"check": True}, headers={"x-cron-secret": secret}, timeout=60,
                      allow_redirects=False)
    print(f"::notice::{site} answered {r.status_code}")
    if r.status_code == 200:
        for p in r.json()["pages"]:
            print("::notice::studio " + json.dumps(p))

for name, key in sorted(os.environ.items()):
    if not name.startswith("K_"):
        continue
    if not key:
        print(f"::notice::{name} not saved on GitHub")
        continue
    d = requests.get(f"{G}/me", params={"fields": "id,name,followers_count", "access_token": key}, timeout=30).json()
    print(f"::notice::{name} " + json.dumps(d if "id" in d else {"dead": d.get("error", {}).get("code")}))
