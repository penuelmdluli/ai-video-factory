"""Original music and sound effects for The Coalition Taxi. Everything is synthesised here, so nothing needs a licence."""
import json
import zlib

import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, sosfilt

SR = 44100
tt = lambda d: np.arange(int(d * SR)) / SR
sweep = lambda f: np.cumsum(f) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def cut(x, f, kind):
    return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)


def build(work):
    tl = json.loads((work / "timeline.json").read_text())
    D, N = tl["D"], int(SR * tl["D"])
    rng = np.random.default_rng(zlib.crc32(tl["id"].encode()))
    noise = lambda d: rng.standard_normal(len(tt(d)))
    mus, fx, vox = np.zeros(N), np.zeros(N), np.zeros(N)

    def add(buf, x, t, g=1.0):
        i = max(0, int(t * SR))
        x = x[:max(0, N - i)]
        buf[i:i + len(x)] += x * g

    # Music: amapiano flavoured. Tempo, key and chords change with the episode.
    beat = 60 / rng.choice([108, 110, 112, 114])
    key = int(rng.integers(-3, 4))
    chords = [
        ([[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]], [33, 29, 31, 28]),
        ([[57, 60, 64, 67], [55, 59, 62, 65], [53, 57, 60, 64], [55, 59, 62, 65]], [33, 31, 29, 31]),
        ([[53, 57, 60, 64], [55, 59, 62, 65], [57, 60, 64, 67], [57, 60, 64, 67]], [29, 31, 33, 33]),
    ][rng.integers(3)]
    tune = np.sort(rng.choice(np.arange(0, 16), 7, replace=False)) / 4

    def kick():
        t = tt(0.28)
        return np.sin(2 * np.pi * sweep(45 + 110 * np.exp(-t * 38))) * np.exp(-t * 11)

    def log_drum(m):
        t = tt(0.42)
        return np.tanh(2.6 * np.sin(2 * np.pi * sweep(hz(m) * (1 + 0.9 * np.exp(-t * 45))))) * np.exp(-t * 5.5) * np.minimum(1, (0.42 - t) / 0.05)

    def keys(notes, d):
        t = tt(d)
        y = sum(np.sin(2 * np.pi * hz(m) * t + 1.1 * np.exp(-t * 5) * np.sin(4 * np.pi * hz(m) * t)) for m in notes)
        return y / len(notes) * np.exp(-t * 2.2) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.05)

    def pluck(m):
        t = tt(0.3)
        return (np.sin(2 * np.pi * hz(m) * t) + 0.35 * np.sin(8 * np.pi * hz(m) * t) * np.exp(-t * 30)) * np.exp(-t * 12)

    bar, t0 = 0, 0.0
    while t0 < D:
        ch, root = [m + key for m in chords[0][bar % 4]], chords[1][bar % 4] + key
        for b in range(4):
            add(mus, kick(), t0 + b * beat, 0.75)
            for q, a in enumerate((0.5, 0.25, 0.8, 0.3)):
                add(mus, cut(noise(0.07), 6500, "high") * np.exp(-tt(0.07) * 55) * a, t0 + (b + q / 4) * beat, 0.17)
        for b in (1, 3):
            add(mus, band(noise(0.16), 900, 3500) * np.exp(-tt(0.16) * 26), t0 + b * beat, 0.35)
        for p in (0, 1.5, 2.5):
            add(mus, keys(ch, beat * 1.2), t0 + p * beat, 0.42)
        for p, up in ((0.75, 12), (1.5, 12), (1.75, 7), (2.75, 12), (3.25, 10), (3.5, 7), (3.75, 12)):
            add(mus, log_drum(root + up), t0 + p * beat, 0.4)
        for n, p in enumerate(tune):
            add(mus, pluck(ch[(n * 2 + bar) % 4] + 12), t0 + p * beat, 0.15)
        t0 += 4 * beat
        bar += 1

    says = lambda s: [p for p in tl["ph"] if p["i"] == s["i"]]
    gain = np.ones(N)

    def dim(a, b, level):
        gain[max(0, int(a * SR)):int(b * SR)] = level

    for s in tl["sh"]:  # silence makes room for the jokes
        if s["scene"] == "fact":
            dim(s["a"], s["b"], 0.5)
        if s.get("quiet") or s.get("light") == "off":
            dim(s["a"], s["b"], 0.05)
        if s["scene"] == "gogo":
            dim(says(s)[-1]["a"] - 0.35, s["b"], 0.1)
        if s["scene"] == "window" and s.get("walk"):
            dim(says(s)[0]["a"] - 0.1, s["b"], 0.05)
    gain = np.convolve(gain, np.ones(882) / 882, "same")

    def whoosh(t, d, a):
        add(fx, band(noise(d), 400, 3000) * np.sin(np.pi * tt(d) / d) ** 2, t, a)

    def boom(t):
        x = tt(0.7)
        add(fx, np.tanh(3 * np.sin(2 * np.pi * sweep(38 + 130 * np.exp(-x * 22)))) * np.exp(-x * 6), t, 0.5)

    def crowd(t, d, a):
        x, y = tt(d), 0
        for f, bw in ((650, 300), (1100, 400), (2400, 700)):
            r = np.exp(-np.pi * bw / SR)
            y = y + lfilter([1 - r], [1, -2 * r * np.cos(2 * np.pi * f / SR), r * r], noise(d))
        add(fx, y / np.abs(y).max() * np.sin(np.pi * x / d) ** 0.6, t, a)

    def ting(t):
        x = tt(1.0)
        for m, q in ((1, 1), (2.76, 0.5), (5.4, 0.25)):
            add(fx, np.sin(2 * np.pi * 1760 * m * x) * np.exp(-x * (4 + m)), t, 0.18 * q)

    for p in tl["ph"]:
        x = tt(0.09)
        add(fx, np.sin(2 * np.pi * sweep(380 + 5200 * x)) * np.exp(-x * 32), p["a"] - 0.05, 0.35)
    def slide(t, d, f0, f1, a):
        x = tt(d)
        add(fx, np.sin(2 * np.pi * sweep(f0 + (f1 - f0) * x / d)) * np.minimum(1, x / 0.02) * np.minimum(1, (d - x) / 0.04), t, a)

    def plop(t, a):
        x = tt(0.16)
        add(fx, np.sin(2 * np.pi * sweep(420 + 900 * np.exp(-((x - 0.09) / 0.04) ** 2))) * np.exp(-x * 22), t, a)

    def honk(t, d, a):
        x = tt(d)
        add(fx, np.tanh(2 * sum(np.sin(2 * np.pi * f * x) for f in (415, 523))) * np.minimum(1, x / 0.01) * np.minimum(1, (d - x) / 0.04), t, a)

    honk(0, 0.1, 0.16)
    for s in tl["sh"]:
        L = says(s)
        if s["i"]:
            whoosh(s["a"] - 0.12, 0.25, 0.3)
        for w in s.get("pop", []):
            boom(next(p for p in L if p["w"] == w)["a"] - 0.3)
        if s["scene"] == "window" and s.get("walk"):
            for i in range(4):  # knocking on the taxi
                x = tt(0.09)
                add(fx, (np.sin(2 * np.pi * 170 * x) + 0.5 * band(noise(0.09), 500, 1800)) * np.exp(-x * 50), s["a"] + 0.25 + i * 0.11, 0.55)
        if s.get("fall"):
            e = [p for p in L if p["w"] == s["fall"]][-1]["b"] + 0.18
            slide(e, 0.42, 1300, 350, 0.16)
            add(fx, band(noise(0.7), 300, 4500) * np.exp(-tt(0.7) * 6), e + 0.42, 0.6)
            for i in range(4):
                plop(e + 0.95 + i * 0.13, 0.22)
        if s.get("tap"):
            e = next((p for p in L if p["w"] == s["who"][1]), L[0])["b"]
            for i in range(3):
                slide(e + 0.05 + i * 0.16, 0.12, 1500 + i * 150, 1900 + i * 150, 0.07)
            if s["tap"] == "wet":
                add(fx, band(noise(s["b"] - e), 500, 5000), e + 0.2, 0.06)
            else:
                add(fx, band(noise(0.35), 150, 900) * np.exp(-tt(0.35) * 7), e + 0.12, 0.35)
                plop(e + 0.95, 0.6)
        if s.get("rain"):
            add(fx, band(noise(s["b"] - s["a"]), 700, 6000), s["a"], 0.045)
        if s.get("moth"):
            x = tt(0.9)
            add(fx, band(noise(0.9), 900, 3000) * (np.sin(2 * np.pi * 15 * x) > 0) * np.sin(np.pi * x / 0.9), next(p for p in L if p["w"] == s["moth"])["b"] + 0.05, 0.13)
        if s.get("light") == "off":
            slide(s["a"] + 0.02, 0.5, 500, 60, 0.2)
        if s["scene"] == "fact":
            ting(s["a"] + 0.2)
        if s["scene"] == "next":
            boom(s["a"] + 0.4)
        for p in L:
            if p["w"] == "all" or p.get("mood") == "laugh":
                crowd(p["a"], 0.9, 0.13)

    speech = sf.read(work / "voice.wav")[0]
    speech = np.pad(speech, (0, max(0, N - len(speech))))[:N]
    speech = cut(speech, 90, "high")
    level = np.sqrt(np.convolve(speech ** 2, np.ones(4000) / 4000, "same")) + 1e-3
    vox += speech * np.minimum(2.2, (0.22 / level) ** 0.45) * 0.8
    duck = 1 - 0.68 * np.clip(np.convolve(np.abs(vox), np.ones(9000) / 9000, "same") * 9, 0, 1)
    fx *= 0.45 + 0.55 * duck
    left = mus * gain * duck * 0.5 + fx + vox * 1.05
    right = mus * gain * duck * 0.5 + np.roll(fx, 176) * 0.95 + vox * 1.05
    out = np.tanh(np.stack([left, right], 1) * 0.9)
    fade = int(0.25 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    sf.write(work / "mix.wav", out / np.abs(out).max() * 0.93, SR, subtype="PCM_16")
