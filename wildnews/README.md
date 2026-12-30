# Wild News with Scoop

Makes a cartoon reel and posts it to the Facebook page, three times a day (about 09:00, 14:00 and 18:00 South African time,
which is 12:30, 17:30 and 21:30 in India, where most followers are). Reels are handed to Facebook at most 24 hours ahead (older ones hardly got views), and ones handed over earlier are swapped for a fresh copy, and Facebook publishes them by itself.
It runs on GitHub Actions: `.github/workflows/wildnews.yml`.
No computer has to be on.

- `episodes/`: one file per episode, posted in name order. An old one is repeated only after 45 days.
- `posted.json`: what has been posted, and what Facebook will publish (`planned`, with a time still to come). To change a planned one, delete it in Facebook's planner and take it out here. The workflow updates it.
- `python check.py`: checks every episode file. Run it before pushing new ones.
- `python make.py episodes/001-cubes.json out.mp4`: makes one reel. Needs `VOICE_MODELS`, see the workflow.
- `python -m unittest`: tests the schedule and the posting steps against a pretend Facebook.
- `page.py`, `brand.js`, `branding/`, `backup/`: the page's pictures and text, and the ones it had before.

**Page:** Mzansi Daily News (112465853843545), to be renamed Wild News with Scoop by Sabelo. The scripts go by the number, so a new name breaks nothing.
**Key:** the page's access token lives in the repository secret `FB_PAGE_TOKEN_BLISSFUL_MOMENTS`. Never put it in a file.
**Pause:** Actions, Wild News autopilot, the "..." menu, Disable workflow. Reels already handed over still go out: delete those in Facebook's planner.

## Writing an episode
Scoop the meerkat interviews one animal about one true, strange fact. Leo, the lion with the camera, ruins it. 10 to 17 seconds.

1. First shot: the `desk`. Scoop says the fact or the problem in one short line. No greeting.
2. The interview: `two` (both), `animal` (close up of the guest), `scoop`. The guest explains the fact in plain words.
3. `leo`: Leo interrupts, usually with `music=0` and a pause (`hold`).
4. The biggest laugh is the last line. `make.py` adds the closing shot, where Scoop names the next episode.

- The fact must be true and checked: `source` is the page where it was read. Leave out folklore, and say "up to" where the source does.
- Animals, places, moods, props and sounds are listed in `check.py`. A new animal is drawn in `engine/animals.js`.
- A line is at most 48 characters. `say` gives a different spelling for the voice. Listen for "can't": it can sound like "can", so write "cannot".
- Most viewers speak English as a second language, and they are all over the world: short words, no local slang.
- Nothing about eating cows or pigs, nothing about religion or politics, nobody real. Keep it fit for children.
- `tease` (40 characters) is what Scoop says at the end of the episode before. Do not give the joke away.
- The caption states the fact and asks a real question. No links. Never ask for tags, likes, shares, votes or comments:
  Facebook shows such posts to fewer people, and `check.py` refuses them.

**From a commit message:** `[post now]` posts the next episode at once, `[post if due]` posts it only when a slot was missed (change `nudge.txt` for this), and `[brand]` puts the pictures and text on the page.
Any other change to this folder makes a test reel and posts nothing.

**Comments:** every run prints the fans' latest comments, encrypted (`comments.py`), so that replies can be drafted. The private key is not in this repository.
