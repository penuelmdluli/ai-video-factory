"""Connect the Facebook page in one go. Run on your own computer, in the ai-video-factory folder:

    python big3yard/connect.py

It opens Facebook in your browser. Approve, and tick the page. The page's permanent key then goes to the clipboard,
and GitHub opens on the form where you paste it. The key is never printed and never written to a file.
"""
import shutil
import subprocess
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import auth_facebook_pages as fb  # noqa: E402

PAGE_ID = "111614073951863"
FORM = "https://github.com/penuelmdluli/ai-video-factory/settings/secrets/actions/new"


def to_clipboard(text):
    for tool in (["clip"], ["pbcopy"], ["xclip", "-selection", "clipboard"]):
        if shutil.which(tool[0]):
            subprocess.run(tool, input=text.encode("ascii"), check=True)
            return
    sys.exit("No clipboard tool was found on this computer.")


def main():
    if not fb.APP_SECRET:
        sys.exit("FB_APP_SECRET is missing from the .env file in the ai-video-factory folder.")
    fb.PERMISSIONS = ["pages_show_list", "pages_read_engagement", "pages_manage_posts"]
    user = fb.exchange_long_lived(fb.get_user_token_via_oauth())
    page = next((p for p in fb.get_all_pages(user) if p["id"] == PAGE_ID), None)
    if not page or not page.get("access_token"):
        sys.exit("Facebook did not give access to the page. Run this again, choose 'Edit settings' and tick the page.")
    to_clipboard(page["access_token"])
    print(f"\nThe key for '{page['name']}' is on your clipboard.")
    print("GitHub is opening. Name: BIG3YARD_PAGE_TOKEN   Secret: paste with Ctrl+V. Then click 'Add secret'.")
    webbrowser.open(FORM)


if __name__ == "__main__":
    main()
