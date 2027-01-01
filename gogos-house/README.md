# Gogo's House

A family comedy cartoon, three new reels a day on the Facebook page Pawsome Daily (100919755007786).

- `episodes/NNN-name.json`: one episode each. Posted in file order. `from` and `expires` (dates) are for holidays. `python check.py` lists what is wrong with a file.
- `make.py episodes/x.json out.mp4 [workdir] [next episode]`: voices (Kokoro), sound, drawing, finished video.
- `run.py`: posts what is due and hands Facebook the reels of the next hours (AHEAD) to publish by itself. Slots are 12:00, 18:00 and 23:00 UTC because most followers are in the US. `posted.json` lists what went out and what Facebook holds, so don't change an episode that is in it.
- `held-back.json`: old copies that Facebook had held too long, moved to 24 January. Fresh copies went out instead, so delete these in Facebook's planner before that day or they come out twice.
- `.github/workflows/gogos-house-daily.yml` runs it. A push that changes this folder only tests it; "[post due]" in the message posts what is due and fills the slots within AHEAD, "[post now]" posts the next one at once.
- `page.py` and `.github/workflows/gogos-house.yml` (branch gogos-house only): the page's pictures and text.

When every episode has been used, the ones shown longest ago (45 days or more) come back. Add new ones before that.

## Writing an episode

Three to five shots, 15 to 25 seconds, one idea, the biggest laugh last. A line fits a bubble up to 46 characters.
Capitals in `text` are stressed by the voice; `say` changes only what is spoken. The words said and shown must match.
`hook` (30 characters) is the red headline of the first 3 seconds, there from the first frame: a question or promise that only the end answers, without giving the last joke away. Start the first shot with something already going wrong.
`tease` (40 characters) is what Junior promises at the end of the reel before. The caption asks a real question, never for tags, likes, shares, votes or comments.
Jokes must work for someone who has never been to South Africa.

Cast: gogo, dolly (the twin), vusi, thandi, jun. Places: kitchen, lounge, yard. Moods, poses, props and events are listed in `check.py` and `engine/scene.js`.
