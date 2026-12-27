"""Check episode files. Run: python check.py [file ...]   (no arguments checks them all)"""
import datetime
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
FANS = {"sun", "pir", "chf"}
MOODS = {"calm", "brag", "point", "angry", "shock", "laugh", "sad", "cry", "smug", "think", "sing"}
PROPS = {"trophy", "phone", "meat", "vuvuzela", "cash", "list", "remote", "pot", "whistle", "drink"}
# Facebook shows a post to fewer people when it asks for tags, likes, shares, votes or comments outright.
BAIT = re.compile(r"\b(tag (a|the|your|them|someone|that)|share (this|if|with)|like (this|if)|vote|comment|type (yes|no|1)|drop (yours|a|your)|double tap)\b", re.I)
PLACES = {"villa", "street", "stadium", "lounge", "braai", "taxi"}


def problems(ep, name):
    out = []
    bad = lambda ok, msg: None if ok else out.append(msg)
    bad(ep.get("id") == name, f"id must be {name}")
    bad(0 < len(ep.get("caption", "")) <= 600, "caption must have 1 to 600 characters")
    bad("http" not in ep.get("caption", ""), "no links in captions")
    bad(not BAIT.search(ep.get("caption", "")), "caption asks for tags, likes, shares, votes or comments; ask a football question instead")
    bad("?" in ep.get("caption", ""), "caption must ask a question")
    bad(0 < len(ep.get("tease", "")) <= 40, "tease must have 1 to 40 characters")
    for day in ("from", "expires"):
        if day in ep:
            datetime.date.fromisoformat(ep[day])
    if "ready" in ep:  # a finished video, nothing to draw
        bad((HERE / ep["ready"]).is_file(), f"{ep['ready']} is missing")
        return out
    if any("board" in s for s in ep["shots"]):
        bad(ep.get("source"), "an episode with a score board needs a source")
    for n, s in enumerate(ep["shots"]):
        at = f"shot {n}: "
        who = s.get("who")
        bad(s.get("scene") in {"solo", "duo", "trio", "var", "drop"}, at + "unknown scene")
        if s.get("scene") in ("solo", "drop"):
            bad(who in FANS | ({"don"} if s["scene"] == "solo" else set()), at + "who must be one character")
        if s.get("scene") == "duo":
            bad(isinstance(who, list) and len(who) == 2 and set(who) <= FANS, at + "who must be two fans")
        if s.get("scene") == "trio" and who:
            bad(set(who) == FANS and len(who) == 3, at + "who must list all three fans")
        bad(s.get("place") in PLACES | {None}, at + "unknown place")
        bad(set((s.get("moods") or {}).values()) <= MOODS | {"cool"}, at + "unknown mood")
        for p in [s.get("prop"), s.get("steal"), *(s.get("props") or {}).values()]:
            bad(p in PROPS | {None}, at + f"unknown prop {p}")
        if "board" in s:
            bad({"home", "hs", "away", "as", "label"} <= set(s["board"]) and {s["board"]["home"], s["board"]["away"]} <= FANS, at + "incomplete board")
        seen = set(who) if isinstance(who, list) else {who}
        on = {"duo": seen | {"all"}, "trio": FANS | {"all", "don"}, "var": {"don"}}.get(s.get("scene"), seen)
        bad(s.get("lines"), at + "no lines")
        for x in s.get("lines", []):
            bad(x["who"] in on, at + f"{x['who']} speaks but is not in the picture")
            bad(1 <= len(x["text"]) <= 62, at + f"line too long for a bubble: {x['text']}")
            bad(x.get("mood") in MOODS | {None} and set((x.get("react") or {}).values()) <= MOODS, at + "unknown mood")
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
