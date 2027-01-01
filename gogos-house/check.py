"""Check episode files. Run: python check.py [file ...]   (no arguments checks them all)"""
import datetime
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
CAST = {"gogo", "dolly", "vusi", "thandi", "jun"}
MOODS = {"calm", "happy", "angry", "smug", "shock", "sad", "guilty", "sus", "cool"}
PLACES = {"kitchen", "lounge", "yard"}
EVENTS = {"title", "shake", "zoom", "faint", "jump", "enter", "door", "break", "slipper", "dark", "scratch", "cricket", "cluck", "ting", "horn", "tick"}
SFX = {"boom", "ting", "scratch", "cricket", "knock", "bite", "clang", "fanfare", "smash", "horn", "cluck", "whoosh", "click", "laugh"}
SCENE = (HERE / "engine/scene.js").read_text(encoding="utf-8")
POSES = set(re.findall(r"^ (\w+):\{L:", SCENE, re.M))
PROPS = set(re.findall(r"(\w+):\(x,y\)=>", SCENE[SCENE.index("const ITEM"):SCENE.index("const slipper=")])) | {"none"}
FLOOR = set(re.findall(r"^ (\w+):\(x,y", SCENE[SCENE.index("const FLOOR"):SCENE.index("function lounge")], re.M))
# Facebook shows a post to fewer people when it asks for tags, likes, shares, votes or comments outright.
BAIT = re.compile(r"\b(tag (a|the|your|them|someone|that)|share (this|if|with)|like (this|if)|vote|comment|type (yes|no|1)|drop (yours|a|your)|double tap)\b", re.I)


def problems(ep, name):
    out = []
    bad = lambda ok, msg: None if ok else out.append(msg)
    cap = ep.get("caption", "")
    bad(ep.get("id") == name, f"id must be {name}")
    bad(0 < len(cap) <= 600 and "?" in cap and "http" not in cap, "caption needs a question, no links and at most 600 characters")
    bad(not BAIT.search(cap), "caption asks for tags, likes, shares, votes or comments")
    bad(0 < len(ep.get("tease", "")) <= 40, "tease must have 1 to 40 characters")
    bad(len(ep.get("hook", "")) <= 30, "hook must have at most 30 characters")
    for day in ("from", "expires"):
        if day in ep:
            datetime.date.fromisoformat(ep[day])
    for n, s in enumerate(ep["shots"]):
        at = f"shot {n}: "
        if s.get("scene") == "card":
            bad(0 < len(s.get("text", "")) <= 24, at + "a card needs a short text")
            continue
        cast, lines = s.get("cast", []), s.get("lines", [])
        bad("scene" not in s and 1 <= len(cast) <= 4 and set(cast) <= CAST and len(set(cast)) == len(cast), at + "cast must be one to four of the family")
        bad(s.get("place") in PLACES | {None}, at + "unknown place")
        bad(lines, at + "no lines")
        bad(set(s.get("moods", {}).values()) <= MOODS and set(s.get("props", {}).values()) <= PROPS and {f[0] for f in s.get("floor", [])} <= FLOOR, at + "unknown mood, prop or thing on the floor")
        for x in lines:
            bad(x["who"] in CAST | {"all"}, at + f"unknown speaker {x['who']}")
            bad(1 <= len(x["text"]) <= 46, at + f"line too long for a bubble: {x['text']}")
            bad({x.get("mood"), *x.get("react", {}).values()} <= MOODS | {None}, at + "unknown mood")
            bad({x.get("pose"), *x.get("poses", {}).values()} <= POSES | {None}, at + f"unknown pose {x.get('pose')}")
            bad(x.get("prop") in PROPS | {None}, at + "unknown prop")
        for e in s.get("ev", []):
            bad(e.get("type") in EVENTS and e.get("sfx") in SFX | {None}, at + f"unknown event {e}")
            bad(e.get("after", 0) <= len(lines) and e.get("on", 0) < len(lines), at + "event points at a missing line")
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
