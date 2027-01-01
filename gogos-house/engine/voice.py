"""Speak every line of an episode and write the timeline the pictures and sound effects follow."""
import hashlib
import json
import os
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample

SR = 44100
VOICES = {  # voice, speed, pitch
    "gogo": ("bf_emma", 1.03, 0.9),
    "dolly": ("bf_emma", 1.1, 1.0),
    "vusi": ("bm_george", 1.18, 0.93),
    "thandi": ("af_bella", 1.16, 1.05),
    "jun": ("bf_lily", 1.12, 1.24),
}
# Spellings that make the English voices say local words properly.
SAY = [
    (r"\bNOOO+!?", "No!"), (r"\bWi-Fi\b", "why-fye"), (r"\bTV\b", "tee-vee"), (r"\bOK\b", "okay"),
]
_model = None


def spoken(text):
    for pattern, sound in SAY:
        text = re.sub(pattern, sound, text)
    # Capitals are for the bubble only; the voice would spell some of them out.
    return re.sub(r"\b[A-Z]{2,}\b", lambda m: m.group().capitalize(), text)


def _speak(who, text):
    global _model
    if _model is None:
        from kokoro_onnx import Kokoro
        models = Path(os.environ["VOICE_MODELS"])
        _model = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
    voice, speed, pitch = VOICES[who]
    x, sr = _model.create(text, voice=voice, speed=speed / pitch, lang="en-us" if voice[0] == "a" else "en-gb")
    loud = np.where(np.convolve(np.abs(x), np.ones(240) / 240, "same") > 0.012)[0]
    x = x[max(0, loud[0] - 300):loud[-1] + 900]
    x = resample(x, int(len(x) * SR / sr / pitch))
    return x / np.abs(x).max() * 0.9


def say(who, text, cache):
    f = cache / (hashlib.md5(repr((who, VOICES[who], text)).encode()).hexdigest() + ".wav")
    if not f.exists():
        sf.write(f, _speak(who, text), SR, subtype="FLOAT")
    return sf.read(f)[0]


def envelope(x):
    n = int(len(x) / SR * 30)
    rms = [float(np.sqrt(np.mean(x[int(j / 30 * SR):int((j + 1.3) / 30 * SR)] ** 2))) for j in range(n)]
    top = max(rms + [1e-6])
    return [round(min(1, r / top * 1.25), 3) for r in rms]


def build(episode, work):
    """Speak the lines and time everything else to them. Returns the length in seconds."""
    cache = work / "voices"
    cache.mkdir(exist_ok=True)
    t, phrases, shots, track = 0.0, [], [], np.zeros(SR * 95)
    for i, shot in enumerate(episode["shots"]):
        info = {k: v for k, v in shot.items() if k not in ("lines", "ev")}
        info.update(i=i, a=t)
        marks = [t]  # when each line starts and ends, so that an event can say "after line 2"
        starts = []
        events = shot.get("ev", [])
        for n, line in enumerate(shot.get("lines", [])):
            t += line.get("gap", 0.12 if i == 0 and n == 0 else 0.3 if n == 0 else 0.18)
            text = spoken(line.get("say", line["text"]))
            if line["who"] == "all":
                takes = [say(w, text, cache) for w in ("vusi", "thandi", "jun")]
                size = max(map(len, takes))
                x = sum(g * resample(y, size) for g, y in zip((0.7, 0.6, 0.6), takes))
                x *= 0.95 / np.abs(x).max()
            else:
                x = say(line["who"], text, cache)
            start = int(t * SR)
            track[start:start + len(x)] += x
            length = len(x) / SR
            phrases.append(dict(i=i, w=line["who"], show=line["text"], a=round(t, 3), b=round(t + length, 3), env=envelope(x),
                                **{k: line[k] for k in ("mood", "react", "pose", "poses", "to", "prop") if k in line}))
            starts.append(t)
            t += length
            marks.append(t)
        t += shot.get("hold", 0.9 if i == len(episode["shots"]) - 1 else 0.14)
        info["b"] = t
        info["ev"] = []
        for e in events:
            at = starts[e["on"]] if "on" in e else marks[e.get("after", 0)]
            out = {k: v for k, v in e.items() if k not in ("after", "on", "plus")}
            out["t"] = round(at + e.get("plus", 0.05), 3)
            if "until" in e:
                out["end"] = round(starts[e["until"]] - 0.15, 3)
            info["ev"].append(out)
        shots.append(info)
    if not 8 <= t <= 60:
        raise ValueError(f"episode is {t:.1f} s long; keep it between 8 and 60 s")
    (work / "timeline.json").write_text(json.dumps(dict(ph=phrases, sh=shots, D=t, id=episode["id"], hook=episode.get("hook"))))
    sf.write(work / "voice.wav", track[:int((t + 0.01) * SR)], SR)
    return t
