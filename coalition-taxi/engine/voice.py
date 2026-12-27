"""Speak every line of an episode and write the timeline that the pictures and sound effects follow."""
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
    "anc": ("bm_george", 1.22, 0.88), "act": ("bf_isabella", 1.15, 1.0), "eff": ("am_fenrir", 1.2, 1.04),
    "da": ("bm_lewis", 1.12, 1.12), "ffp": ("am_onyx", 1.0, 0.96), "mk": ("am_puck", 1.08, 0.95),
    "pa": ("af_bella", 1.15, 1.0), "ifp": ("bm_daniel", 1.08, 0.86), "gogo": ("bf_emma", 1.0, 0.93),
}
CROWD = {"anc": 0.5, "act": 0.45, "eff": 1.0, "mk": 0.4, "pa": 0.45, "ifp": 0.4}
SAY = [  # spellings that make the English voices say local words properly
    (r"\bJoburg\b", "Joe-burg"), (r"\bTshwane\b", "Tswah-neh"), (r"\bEkurhuleni\b", "Eh-koo-roo-lay-nee"),
    (r"\bGogo\b", "Gaw-gaw"), (r"\bEish\b", "Aysh"), (r"\bHaibo\b", "Hi-baw"), (r"\bMzansi\b", "M-zun-zee"),
    (r"\bspaza\b", "spah-zah"), (r"\bbraai\b", "bry"), (r"\bpap\b", "pup"), (r"\bANC\b", "A.N.C."), (r"\bDA\b", "D.A."),
    (r"\bEFF\b", "E.F.F."), (r"\bMK\b", "M.K."), (r"\bPA\b", "P.A."), (r"\bIFP\b", "I.F.P."), (r"\bWi-?Fi\b", "why-fye"),
]
_model = None


def spoken(text):
    text = text.replace("*", "")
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
    cache = work / "voices"
    cache.mkdir(exist_ok=True, parents=True)
    t, phrases, shots, track = 0.0, [], [], np.zeros(SR * 95)
    for i, shot in enumerate(episode["shots"]):
        info = {k: v for k, v in shot.items() if k != "lines"}
        info.update(i=i, a=t)
        for n, line in enumerate(shot["lines"]):
            first = 0.08 if i == 0 else 0.25
            if n == 0 and shot["scene"] == "window" and shot.get("walk"):
                first = 0.7  # Gogo walks in and knocks before she speaks
            t += line.get("gap", first if n == 0 else 0.18)
            text = spoken(line.get("say", line["text"]))
            if line["who"] == "all":
                takes = [say(w, text, cache) for w in CROWD]
                size = max(map(len, takes))
                x = sum(g * resample(y, size) for g, y in zip(CROWD.values(), takes))
                x *= 0.95 / np.abs(x).max()
            else:
                x = say(line["who"], text, cache)
            start = int(t * SR)
            track[start:start + len(x)] += x
            length = len(x) / SR
            phrases.append(dict(i=i, w=line["who"], show=line["text"], a=round(t, 3), b=round(t + length, 3), fact=shot["scene"] == "fact",
                                mood=line.get("mood"), react=line.get("react"), env=envelope(x)))
            t += length
        t += shot.get("hold", 1.2 if i == len(episode["shots"]) - 1 else 0.7 if shot["scene"] == "fact" else 0.2)
        info["b"] = t
        shots.append(info)
    if not 12 <= t <= 60:
        raise ValueError(f"episode is {t:.1f} s long; keep it between 12 and 60 s")
    (work / "timeline.json").write_text(json.dumps(dict(ph=phrases, sh=shots, D=t, id=episode["id"])))
    sf.write(work / "voice.wav", track[:int((t + 0.01) * SR)], SR)
    return t
