"""Turn one episode file into a finished reel. Run: python make.py shows/phone/episodes/<name>.json out.mp4"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "engine"))
from check import load  # noqa: E402


def make(path, out, work=None, after=None, stills=False):
    """after is the episode that comes next: the closing shot names it, so that people follow to see it."""
    path = Path(path).resolve()
    folder = path.parent.parent
    show = json.loads((folder / "show.json").read_text(encoding="utf-8"))
    ep = load(path)
    import sound  # here, so that run.py can check the key and the schedule before the heavy tools are installed
    import voice
    work = Path(work or tempfile.mkdtemp(prefix="show-"))
    work.mkdir(parents=True, exist_ok=True)
    tease = f"Next: {load(after)['tease']}" if after else "Follow for MORE!"
    ep["shots"].append({"view": "end", "hold": 1.0, "lines": [{"who": show["ender"], "text": tease}]})
    length = voice.build(ep, work, show["voices"])
    env = {**os.environ, "SHOW_DIR": str(folder)}
    if stills:  # one picture per shot, late in its last line
        tl = json.loads((work / "timeline.json").read_text())
        times = [f"{max(p['b'] for p in tl['ph'] if p['i'] == s['i']) - 0.12:.2f}" for s in tl["sh"]]
        subprocess.run(["node", str(HERE / "engine/shoot.js"), str(work), "still", *times], check=True, env=env)
        files = sum((["-i", str(work / f"still_{float(t):g}.jpg" if (work / f"still_{float(t):g}.jpg").exists() else work / f"still_{t}.jpg")] for t in times), [])
        n = len(times)
        join = "".join(f"[{i}]scale=300:-1[a{i}];" for i in range(n)) + "".join(f"[a{i}]" for i in range(n)) + f"hstack={n}"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *files, "-filter_complex", join, "-frames:v", "1", "-update", "1", str(out)], check=True)
        print(f"{ep['id']}: {length:.1f} s")
        return ep
    sound.build(work)
    subprocess.run(["node", str(HERE / "engine/shoot.js"), str(work), "all"], check=True, env=env)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", str(work / "fr/%05d.jpg"), "-i", str(work / "mix.wav"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-g", "60",
                    "-af", "volume=-1dB,alimiter=limit=0.6:level=false:attack=3:release=60",  # room for AAC, which overshoots loud peaks
                    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    print(f"{ep['id']}: {length:.1f} s, {Path(out).stat().st_size / 1e6:.1f} MB")
    return ep


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--stills"]
    make(*args, stills="--stills" in sys.argv)
