"""Check episode files. Run: python check.py [phone|fridge]   (no argument checks both shows)"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
SHOWS = HERE / "shows"
SCENE = (HERE / "engine/scene.js").read_text(encoding="utf-8")
SOUND = (HERE / "engine/sound.py").read_text(encoding="utf-8")
MOODS = {"happy", "sad", "angry", "shock", "smug", "sus", "calm", "guilty"}
ACTS = {"", "panic", "shiver", "jump", "faint", "hips", "point", "pointl", "sleep", "sweat"}
FX = set(re.findall(r"(\w+)=", re.search(r"sounds=dict\((.*)\)", SOUND).group(1))) - {"g"}
KEYS = {"view", "on", "lines", "set", "props", "fx", "big", "bigAt", "bigY", "dark", "light", "shake", "music", "hold"}
# Facebook shows a post to fewer people when it asks for tags, likes, shares, votes or comments outright.
BAIT = re.compile(r"\b(tag (a|your|them|someone)|share (this|if|with)|like (this post|if)|vote|comment|type (yes|no|1)|drop (yours|a|your)|double tap)\b", re.I)


def names(show):
    """Who, where and with what: read from the drawings, so that the two can never disagree."""
    js = (SHOWS / show / "cast.js").read_text(encoding="utf-8")
    cast, sets, prop = js.index("const CAST="), js.index("const SETS="), js.index("const PROP=")
    find = lambda pattern, text: set(re.findall(pattern, text, re.M))
    return (find(r"^ (\w+):\{name:", js[cast:sets]), find(r"^ (\w+)\(\)\{", js[sets:prop]),
            find(r"(?:^ |\{)(\w+):\(x,y,s", js[prop:]) | find(r",(\w+):\(x,y,s", js[prop:]) | {"heart", "zzz", "sign"})


def problems(ep, name, show):
    cast, sets, props = names(show)
    out = []
    bad = lambda ok, msg: None if ok else out.append(msg)
    cap = ep.get("caption", "")
    bad(ep.get("id") == name, f"id must be {name}")
    bad(0 < len(cap) <= 600 and "?" in cap, "caption must have 1 to 600 characters and ask a question")
    bad("http" not in cap, "no links in captions")
    bad(not BAIT.search(cap), "caption asks for tags, likes, shares, votes or comments; ask a real question instead")
    bad(0 < len(ep.get("tease", "")) <= 40, "tease must have 1 to 40 characters")
    bad(ep.get("set") in sets, "unknown set")
    bad(ep.get("shots"), "no shots")
    for n, s in enumerate(ep.get("shots", [])):
        at, on = f"shot {n}: ", [q[0] for q in s.get("on", [])]
        bad(s.get("view") in ("wide", "close"), at + "unknown view")
        bad(not set(s) - KEYS, at + f"unknown keys {set(s) - KEYS}")
        bad(s.get("set") in sets | {None}, at + "unknown set")
        bad(len(on) == 1 if s.get("view") == "close" else 1 <= len(on) <= 3, at + "wrong number of characters")
        for q in s.get("on", []):
            bad(q[0] in cast - {"boss"}, at + f"unknown character {q[0]}")
            bad(len(q) > 1 and q[1] in MOODS, at + f"unknown mood for {q[0]}")
            bad(len(q) < 3 or q[2] in ACTS, at + f"unknown act for {q[0]}")
        for p in s.get("props", []):
            bad(p[0] in props, at + f"unknown prop {p[0]}")
        bad(s.get("lines"), at + "no lines")
        for f in s.get("fx", []):
            bad(f[0] in FX and (f[1] in ("start", "end") or f[1] in range(len(s["lines"]))), at + f"bad sound {f}")
        for x in s.get("lines", []):
            bad(x["who"] in {*on, "boss"} & cast, at + f"{x['who']} speaks but is not in the picture")
            bad(1 <= len(x["text"]) <= 48, at + f"line too long for a bubble: {x['text']}")
    return out


def load(path):
    path = Path(path)
    ep = json.loads(path.read_text(encoding="utf-8"))
    found = problems(ep, path.stem, path.parent.parent.name)
    if found:
        raise ValueError(f"{path.name}: " + "; ".join(found))
    return ep


if __name__ == "__main__":
    failed = 0
    for show in sys.argv[1:] or sorted(d.name for d in SHOWS.iterdir()):
        files = sorted((SHOWS / show / "episodes").glob("*.json"))
        for f in files:
            try:
                load(f)
            except Exception as e:  # report every broken file, not only the first
                failed += 1
                print("BAD", show, e)
        print(f"{show}: {len(files)} episodes checked")
    sys.exit(bool(failed))
