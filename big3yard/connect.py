"""Connect the Facebook page in one go. Run on your own computer, in the ai-video-factory folder:

    python big3yard/connect.py

It first tries every Facebook key in the .env files of this folder, so a master key there is found and used.
If none opens the page, it opens Facebook in your browser: approve, and tick the page. The page's key then goes to
the clipboard, and GitHub opens on the form where you paste it. The key is never printed and never written to a file.
"""
import re
import shutil
import subprocess
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import requests  # noqa: E402

import auth_facebook_pages as fb  # noqa: E402

PAGE_ID = "111614073951863"
FORM = "https://github.com/penuelmdluli/ai-video-factory/settings/secrets/actions/new"


def to_clipboard(text):
    for tool in (["clip"], ["pbcopy"], ["xclip", "-selection", "clipboard"]):
        if shutil.which(tool[0]):
            subprocess.run(tool, input=text.encode("ascii"), check=True)
            return
    sys.exit("No clipboard tool was found on this computer.")


def ask(path, key, **params):
    try:
        return requests.get(f"{fb.GRAPH_API}/{path}", params=params, headers={"Authorization": f"OAuth {key}"}, timeout=20).json()
    except (requests.RequestException, ValueError):
        return {}


def from_saved_keys():
    """The page, opened with a key that is already on this computer. Only the names of the keys are shown."""
    tried = set()
    for file in sorted(ROOT.glob(".env*")) + sorted(ROOT.glob("*/.env*")):
        if not file.is_file():
            continue
        for name, key in re.findall(r"^\s*(?:export\s+)?(\w+)\s*=\s*[\"']?(EAA\w{60,})", file.read_text(encoding="utf-8", errors="ignore"), re.M):
            if key in tried:
                continue
            tried.add(key)
            page = ask(PAGE_ID, key, fields="name,access_token")
            if "access_token" not in page and ask("me", key, fields="id").get("id") == PAGE_ID:
                page["access_token"] = key
            print(f"  {name}: {'opens the page' if 'access_token' in page else 'no'}")
            if "access_token" in page:
                return {"name": page.get("name", "the page"), **page}
    print(f"{len(tried)} saved Facebook keys tried, none opens the page.")
    return None


def from_login():
    if not fb.APP_SECRET:
        sys.exit("FB_APP_SECRET is missing from the .env file in the ai-video-factory folder.")
    fb.PERMISSIONS = ["pages_show_list", "pages_read_engagement", "pages_manage_posts"]
    user = fb.exchange_long_lived(fb.get_user_token_via_oauth())
    page = next((p for p in fb.get_all_pages(user) if p["id"] == PAGE_ID), None)
    if not page or not page.get("access_token"):
        sys.exit("Facebook did not give access to the page. Run this again, choose 'Edit settings' and tick the page.")
    return page


def main():
    print("Trying the Facebook keys saved on this computer:")
    page = from_saved_keys() or from_login()
    to_clipboard(page["access_token"])
    print(f"\nThe key for '{page['name']}' is on your clipboard.")
    print("GitHub is opening. Name: BIG3YARD_PAGE_TOKEN   Secret: paste with Ctrl+V. Then click 'Add secret'.")
    webbrowser.open(FORM)


if __name__ == "__main__":
    main()
