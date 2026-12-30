# The Big 3 Yard autopilot

Makes a cartoon reel and posts it to the Facebook page, three times a day (07:00, 13:00 and 19:00 South African time).
Each run hands Facebook the reels for the next 24 hours in advance (longer got no views), and Facebook publishes them on time, also when GitHub's timer is silent.
It runs on GitHub Actions: `.github/workflows/big3yard.yml`. No computer has to be on.

- `episodes/`: one file per episode, posted in name order. Dated ones (`from`, `expires`) go first while they are valid.
- `posted.json`: what has been posted. The workflow updates it.
- `python check.py`: checks every episode file. Run it before pushing new ones.
- `python make.py episodes/002-the-remote.json out.mp4`: makes one reel. Needs `VOICE_MODELS`, see the workflow.
- `python -m unittest`: tests the schedule and the posting steps against a pretend Facebook.

**Page:** Smart Money Mzansi (107465491085378), picked by Sabelo on 2026-12-26 to become The Big 3 Yard. To move, change `PAGE_ID` in `run.py` and `connect.py`, and the secret name in the workflow.
**Key:** the page's access token lives in the repository secret `FB_PAGE_TOKEN_AI_MONEY`. Never put it in a file.
**Pause:** Actions, The Big 3 Yard autopilot, the "..." menu, Disable workflow.

## Writing an episode
Scenes: `solo` (one, close up), `duo`, `trio`, `var` (the donkey's verdict), `drop` (falling from the sky). `steal` lets VAR walk through a trio with a prop.
Characters: `sun` Bra Cash, `pir` Zinzi, `chf` Malume, `don` VAR, `all` the three fans together. Moods, props and places are listed in `check.py`.
Open with the insult or the problem, keep it between 10 and 20 seconds, and put the biggest laugh last. A line is at most 62 characters, and `say` gives a different spelling for the voice.
No real people. A score, a table position or any other fact needs a checked `source`, and an `expires` date if it can change. Captions carry no links.
The caption asks a real football question that people want to argue about. Never ask for tags, likes, shares, votes or comments: Facebook shows such posts to fewer people, and `check.py` refuses them.
`tease` is one short line (40 characters) that sells the episode without giving the joke away. VAR says it at the end of the reel before it, with the time of the next one, and the next run keeps that promise.

**Start a post from a commit:** put `[post now]` in the message of a commit that changes `big3yard/`. `[post if due]` is the safe form for when GitHub's timer is silent: it posts only if a slot was missed (write the time into `nudge.txt`). Every run also tests the key and shows the result on the run's page.

**Comments:** every run prints the fans' latest comments, encrypted (`comments.py`), so that replies can be drafted. The private key is not in this repository.
