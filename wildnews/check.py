"""Check episode files. Run: python check.py [file ...]   (no arguments checks them all)"""
import datetime
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
JS = (HERE / "engine/scene.js").read_text(encoding="utf-8")
KINDS = set(re.findall(r"^(\w+):\{head:", (HERE / "engine/animals.js").read_text(encoding="utf-8"), re.M))
PLACES = set(re.findall(r"(\w+):\['#", JS))
VIEWS = {"desk", "two", "animal", "scoop", "leo"}
MOODS = {"happy", "sad", "angry", "shock", "smug", "sus", "calm", "guilty"}
PROPS = {"cube", "mug", "bee", "shrimp", "burger", "pebble", "leaf", "mic", "zzz", "heart", "tomato", "bean", "bag"}
FX = {"whistle", "bark", "buzz", "snore", "splat", "plop", "spring", "wow", "sting", "crickets", "boom", "ting", "growl", "knock", "bite", "scratch"}
# Facebook shows a post to fewer people when it asks for tags, likes, shares, votes or comments outright.
BAIT = re.compile(r"\b(tag (a|the|your|them|someone|that)|share (this|if|with)|like (this|if)|vote|comment|type (yes|no|1)|drop (yours|a|your)|double tap)\b", re.I)


def problems(ep, name):
    out = []
    bad = lambda ok, msg: None if ok else out.append(msg)
    cap = ep.get("caption", "")
    bad(ep.get("id") == name, f"id must be {name}")
    bad(0 < len(cap) <= 600 and "?" in cap, "caption must have 1 to 600 characters and ask a question")
    bad("http" not in cap, "no links in captions")
    bad(not BAIT.search(cap), "caption asks for tags, likes, shares, votes or comments; ask a real question instead")
    bad(0 < len(ep.get("tease", "")) <= 40, "tease must have 1 to 40 characters")
    bad(str(ep.get("source", "")).startswith("https://"), "every episode needs the page where its fact was checked")
    bad(ep.get("kind") in KINDS, "unknown animal")
    bad(ep.get("place") in PLACES, "unknown place")
    bad(0 < len(ep.get("name", "")) <= 16 and len(ep.get("voice", [])) == 3, "needs a name and a voice")
    for day in ("from", "expires"):
        if day in ep:
            datetime.date.fromisoformat(ep[day])
    shots = ep.get("shots", [])
    bad(shots and shots[0].get("view") == "desk", "the first shot must be the desk")
    for n, s in enumerate(shots):
        at = f"shot {n}: "
        view = s.get("view")
        bad(view in VIEWS, at + "unknown view")
        for who in ("scoop", "animal", "leo"):
            bad((s.get(who) or {}).get("mood") in MOODS | {None}, at + f"unknown mood for {who}")
        for p in [*(p[0] for p in s.get("props", [])), (s.get("leo") or {}).get("hold")]:
            bad(p in PROPS | {None}, at + f"unknown prop {p}")
        for f in s.get("fx", []):
            bad(f[0] in FX and (f[1] in ("start", "end") or f[1] in range(len(s["lines"]))), at + f"bad sound {f}")
        on = {"desk": {"scoop"}, "leo": {"leo"}}.get(view, {"scoop", "animal"})
        bad(s.get("lines"), at + "no lines")
        for x in s.get("lines", []):
            bad(x["who"] in on, at + f"{x['who']} speaks but is not in the picture")
            bad(1 <= len(x["text"]) <= 48, at + f"line too long for a bubble: {x['text']}")
    return out


def load(path):
    ep = json.loads(Path(path).read_text(encoding="utf-8"))
    found = problems(ep, Path(path).stem)
    if found:
        raise ValueError(f"{Path(path).name}: " + "; ".join(found))
    return ep


if __name__ == "__main__":
    files = sys.argv[1:] or sorted((HERE / "episodes").glob("*.json"))
    failed = 0
    for f in files:
        try:
            load(f)
        except Exception as e:  # report every broken file, not only the first
            failed += 1
            print("BAD", e)
    print(f"{len(files) - failed} of {len(files)} episodes are fine")
    sys.exit(bool(failed))
