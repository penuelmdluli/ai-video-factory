"""Can one of the Facebook keys already written in this repository's code open the page? Read-only: it posts and changes nothing.

Sabelo asked for the keys in ai-video-factory to be used. Keys are masked and only totals are printed, because this log is public.
"""
import os
import re
import subprocess

import requests

import run

text = subprocess.run(["git", "grep", "-IhoE", "EAA[A-Za-z0-9]{100,}"], capture_output=True, text=True, cwd=run.HERE.parent).stdout
keys = set(re.findall(r"EAA[A-Za-z0-9]{100,}", text))
for key in keys:
    print(f"::add-mask::{key}")
good = refused = unreachable = 0
for key in keys:
    os.environ["FB_PAGE_TOKEN"] = key
    try:
        run.use_page_key()
        good += 1
    except RuntimeError:
        refused += 1
    except requests.RequestException:
        unreachable += 1
print(f"::notice::Key search: {len(keys)} keys in the code, {good} can open the page, {refused} refused, {unreachable} not checked.")
