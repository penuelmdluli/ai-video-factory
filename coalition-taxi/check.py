"""Check episode files. Run: python check.py [file ...]   (no arguments checks them all)"""
import datetime
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
PARTIES = {"anc", "act", "eff", "da", "ffp", "mk", "pa", "ifp"}
MOODS = {"calm", "brag", "point", "angry", "shock", "laugh", "sad", "smug", "think"}
PROPS = {"bucket", "phone", "candle", "cash", "list", "mic", "shovel", "scissors", "megaphone", "plate", "umbrella", "key", "calculator", "wallet", "cone"}
PLACES = {"street", "home", "hall", "spaza", "rank"}
ICONS = {"seat", "water", "pipe", "pothole", "money", "cash", "bulb", "vote", "taxi", "chairs", "clock", "truck", "list"}


def problems(ep, name):
    out = []
    bad = lambda ok, msg: None if ok else out.append(msg)
    cap = ep.get("caption", "")
    bad(ep.get("id") == name, f"id must be {name}")
    bad(0 < len(cap) <= 700, "caption must have 1 to 700 characters")
    bad("http" not in cap, "no links in captions")
    bad("satire" in cap.lower(), "the caption must say it is satire")
    for day in ("from", "expires"):
        if day in ep:
            datetime.date.fromisoformat(ep[day])
    for n, s in enumerate(ep["shots"]):
        at, scene, who = f"shot {n}: ", s.get("scene"), s.get("who") or []
        crew = set(s.get("crew") or [])
        bad(scene in {"cab", "roof", "window", "meet", "gogo", "next", "fact"}, at + "unknown scene")
        bad(s.get("place") in PLACES | {None}, at + "unknown place")
        bad(crew <= {"mk", "pa", "ifp"} and set(s.get("pop") or []) <= crew, at + "crew can be mk, pa, ifp; pop must be in the crew")
        bad(set((s.get("moods") or {}).values()) <= MOODS, at + "unknown mood")
        bad(set((s.get("props") or {}).values()) | {s.get("prop")} <= PROPS | {None}, at + "unknown prop")
        seats = {"anc", "act", "eff", "da", "ffp"} | crew - {None}
        on = {"cab": seats | {"all"}, "roof": seats | {"all"}, "window": seats | {"all", "gogo"}, "meet": set(who) | {"all"}}.get(scene, {"gogo"})
        if scene == "meet":
            bad(len(who) in (2, 3) and len(set(who)) == len(who) and set(who) <= PARTIES | {"gogo"}, at + "who must be two or three characters")
            bad(s.get("fall") in {None, who[1] if len(who) == 2 else None}, at + "only the second of two can fall")
            bad(not s.get("tap") or len(who) == 2, at + "the tap needs two characters")
        if scene == "fact":
            bad(s.get("source"), at + "a fact needs a source")
            bad(s.get("icon") in ICONS, at + "unknown icon")
            bad(len(s.get("lines", [])) == 2, at + "a fact has two lines")
        if scene == "next":
            bad(0 < len(s.get("sign", "")) <= 30, at + "needs a short sign")
        bad(s.get("lines"), at + "no lines")
        for x in s.get("lines", []):
            bad(x["who"] in on, at + f"{x['who']} speaks but is not in the picture")
            bad(1 <= len(x["text"]) <= (170 if scene == "fact" else 56), at + f"line too long: {x['text']}")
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
