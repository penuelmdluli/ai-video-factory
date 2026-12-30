# The Coalition Taxi

Political comedy reels: an episode is a script (JSON), and the studio turns it into a finished, voiced cartoon.

- **Approval:** a script goes into `episodes/` only after Sabelo has said yes to it. The autopilot posts nothing else.
- **Posting:** a push to `main` with `[post due]` in the message runs `autopilot.py`. It hands Facebook the approved episodes for the next 14 hours, in file order, and Facebook publishes them at 07:00, 13:00 and 19:00 South African time. The timed runs keep doing that. A slot missed today is made up at once. `[post now]` also posts the next one immediately. `posted.json` lists what went out and what is scheduled; `[take back]` with `[post due]` deletes the scheduled ones and hands them over again; take the script out of `episodes/` first to stop it.
- **Tests:** any other push to this folder on `main` checks the scripts, runs the tests and makes `sample.json`, and posts nothing.
- **Make one yourself:** `npm ci`, `pip install -r requirements.txt`, put the Kokoro voice files in a folder named by `VOICE_MODELS`, then `python make.py episodes/<name>.json out.mp4`.
- **Rules for scripts:** made-up politicians, every party teased equally, residents get the last word, one sourced fact, no quotes given to real people, no corruption claims without an official finding, the word "satire" in the caption, and no begging for tags or shares. `check.py` tests the parts a program can.
- `engine/logos/` holds the party emblems. Delete a file to drop one. The SATIRE label stays on screen.
- `episode-1/`, `episode-2/`, `branding/` and `page.py` are the hand-made start of the show. They are used from the branch `coalition-taxi`.
