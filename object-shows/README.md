# Object shows

Three cartoon shows that share one engine and post by themselves: three reels a day each (South African time):

| Folder | Show | Facebook page | Hours |
|---|---|---|---|
| `shows/phone` | Inside My Phone | Mzansi Tech Live | 7, 13, 19 |
| `shows/fridge` | Fridge Life | Herbal Organic Life | 8, 14, 20 |
| `shows/family` | The Family IT Guy | Penuel Mdluli (paused, its key has expired) | 6, 12, 18 |

## Posting
`.github/workflows/object-shows.yml` gives Facebook a reel for every free slot of the next 14 hours, in file order, and Facebook
publishes them on time by itself. `posted.json` in each show lists what went out and what is scheduled.
When a show runs out of new episodes, it repeats the ones older than 45 days, and posts nothing if there are none.

A push here only tests. In the commit message, `[post now]` posts the next episode of every show, `[post due]` fills the coming slots, `[post due] [take back]` first takes back reels that Facebook would hold for more than 16 hours, `[views]` lists the newest reels with their views, and `[brand]` puts the pictures
and text on the pages (the old ones are kept in `shows/<show>/backup/`).

The page keys are not here. iVideo Studio holds them and posts for this workflow, which proves who it is with GitHub's signed
identity. See `src/app/api/cartoon-pages/route.ts` in genesis-studio. It accepts only this workflow file on `main`.

A `"paused": "why"` line in `show.json` stops one show.

## Writing episodes
- One small everyday problem, 4 to 6 shots, 11 to 18 seconds. The first line must work without knowing the show. The biggest laugh is last.
- Under 9 words a line. People must be able to follow it with the sound off.
- `tease` finishes "Next: ..." at the end of the episode before it.
- The caption asks a real question. Never ask people to tag, share, vote or comment something.
- `python check.py` refuses what breaks the rules, and lists the moods, acts, props and sets.
- Say "cannot" when the word matters, because the voices make "can't" sound like "can". Listen to every line.

## Trying one
```
python make.py shows/phone/episodes/001-one-percent.json out.mp4            # the reel
python make.py shows/phone/episodes/001-one-percent.json sheet.jpg --stills  # one picture per shot
```
Needs ffmpeg, `pip install -r requirements.txt`, `npm ci`, and the two Kokoro files in `$VOICE_MODELS` (see the workflow).
