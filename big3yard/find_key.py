"""Can one of the Facebook keys saved in this repository's secrets open the page? Read-only: it posts and changes nothing.

Sabelo asked for every available Facebook key to be checked for a master key. GitHub masks the values in the log.
Each line names a secret and says only whether it is there and whether it opens the page.
"""
import os

import requests

import run

for name in sorted(n for n in os.environ if n.startswith("TRY_")):
    key = os.environ[name].strip()
    if not key:
        result = "not saved"
    else:
        os.environ["FB_PAGE_TOKEN"] = key
        try:
            page_key = run.use_page_key()
            if page_key:
                print(f"::add-mask::{page_key}")
            result = "OPENS THE PAGE"
        except RuntimeError:
            result = "saved, does not open the page"
        except requests.RequestException:
            result = "saved, could not be checked"
    print(f"::notice::{name[4:]}: {result}")
