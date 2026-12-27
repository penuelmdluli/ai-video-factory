"""Turn one episode file into a finished reel. Run: python make.py episodes/<name>.json out.mp4 [workdir] [next episode file]"""
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "engine"))
from check import load  # noqa: E402


def closing(after):
    """Junior names the next episode, so that people follow to see it."""
    text = f"Next: {after['tease']}" if after else "More from Gogo very SOON!"
    return {"scene": "next", "hold": 1.0, "lines": [{"who": "jun", "text": "Follow us!", "gap": 0.3}, {"who": "jun", "text": text, "gap": 0.12}]}


def timeline(path, work, after=None):
    """Voices, timing and sound, everything but the pictures."""
    import sound  # here, so that run.py can check the key and the schedule before the heavy tools are installed
    import voice
    ep = load(path)
    work.mkdir(parents=True, exist_ok=True)
    ep["shots"][-1].setdefault("hold", 0.8)
    ep["shots"].append(closing(load(after) if after else None))
    length = voice.build(ep, work)
    sound.build(work)
    return ep, length


def make(path, out, work=None, after=None):
    work = Path(work or tempfile.mkdtemp(prefix="gogos-house-"))
    ep, length = timeline(path, work, after)
    subprocess.run(["node", str(HERE / "engine/shoot.js"), str(work), "all"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", str(work / "fr/%05d.jpg"), "-i", str(work / "mix.wav"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-g", "60",
                    "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    print(f"{ep['id']}: {length:.1f} s, {Path(out).stat().st_size / 1e6:.1f} MB")
    return ep


if __name__ == "__main__":
    make(sys.argv[1], sys.argv[2], *sys.argv[3:5])
