"""Turn one episode file into a finished reel. Run: python make.py episodes/<name>.json out.mp4"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "engine"))
from check import load  # noqa: E402


def make(path, out, work=None):
    ep = load(path)
    if "ready" in ep:
        shutil.copyfile(HERE / ep["ready"], out)
        return ep
    import sound  # here, so that run.py can check the key and the schedule before the heavy tools are installed
    import voice
    work = Path(work or tempfile.mkdtemp(prefix="big3yard-"))
    work.mkdir(parents=True, exist_ok=True)
    length = voice.build(ep, work)
    sound.build(work)
    subprocess.run(["node", str(HERE / "engine/shoot.js"), str(work), "all"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", str(work / "fr/%05d.jpg"), "-i", str(work / "mix.wav"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-g", "60",
                    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    print(f"{ep['id']}: {length:.1f} s, {Path(out).stat().st_size / 1e6:.1f} MB")
    return ep


if __name__ == "__main__":
    make(sys.argv[1], sys.argv[2], *sys.argv[3:4])
