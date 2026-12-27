"""Turn one episode file into a finished reel. Run: python make.py episodes/<name>.json out.mp4"""
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "engine"))
from check import load  # noqa: E402


def teaser(ep):
    """The closing shot: Scoop names the next episode, so that people follow to see it."""
    lines = [{"who": "scoop", "text": "Follow for MORE!"}] if ep is None else [{"who": "scoop", "text": f"Next: {ep['tease']}"}]
    return {"view": "end", "hold": 1.0, "lines": lines}


def make(path, out, work=None, after=None):
    ep = load(path)
    import sound  # here, so that run.py can check the key and the schedule before the heavy tools are installed
    import voice
    work = Path(work or tempfile.mkdtemp(prefix="wildnews-"))
    work.mkdir(parents=True, exist_ok=True)
    ep["shots"].append(teaser(load(after) if after else None))
    length = voice.build(ep, work)
    sound.build(work)
    subprocess.run(["node", str(HERE / "engine/shoot.js"), str(work), "all"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", str(work / "fr/%05d.jpg"), "-i", str(work / "mix.wav"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-g", "60",
                    "-af", "volume=-1dB,alimiter=limit=0.7:level=false:attack=3:release=60",  # room for AAC, which overshoots loud peaks
                    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    print(f"{ep['id']}: {length:.1f} s, {Path(out).stat().st_size / 1e6:.1f} MB")
    return ep


if __name__ == "__main__":
    make(sys.argv[1], sys.argv[2], *sys.argv[3:4])
