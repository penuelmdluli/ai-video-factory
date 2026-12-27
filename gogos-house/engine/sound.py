"""Original music and sound effects, mixed under the voices. Everything is synthesised here, so nothing needs a licence."""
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

    # A shot can ask for silence, and the music also dips for a surprise.
    gain = np.ones(N)
    for s in tl["sh"]:
        if s.get("music") in ("stop", "low"):
            gain[int(s["a"] * SR):int(s["b"] * SR)] = 0 if s["music"] == "stop" else 0.25
        for e in s["ev"]:
            if e["type"] in ("faint", "scratch", "slipper", "zoom"):
                gain[int(e["t"] * SR):int(s["b"] * SR)] = 0
            if e["type"] == "dark":
                gain[int(e["t"] * SR):int(e.get("end", s["b"]) * SR)] = 0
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
    for s in tl["sh"]:
        if s["i"]:
            whoosh(s["a"] - 0.12, 0.25, 0.3)
    def scratch(t):
        x=tt(.3);add(fx,band(noise(.3),700,4200)*np.abs(np.sin(2*np.pi*(9-14*x)*x))*np.exp(-x*5),t,.5)
    def cricket(t,n):
        for i in range(n):
            for j in range(3):
                x=tt(.035);add(fx,np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/.035),t+i*.21+j*.045,.09)
    def knock(t,a=.9):
        x=tt(.14);add(fx,(np.sin(2*np.pi*150*x)+.5*band(noise(.14),400,1500))*np.exp(-x*38),t,a)
    def bite(t,a=.6):
        x=tt(.16);g=(rng.random(len(x))>.9)*rng.standard_normal(len(x));add(fx,band(g*2.2,900,6500)*np.exp(-x*18)+.4*band(noise(.16),300,1200)*np.exp(-x*30),t,a)
    def clang(t,a):
        x=tt(.7)
        for m,q in((1,1),(2.31,.6),(3.9,.4),(5.7,.25)):add(fx,np.sin(2*np.pi*430*m*x)*np.exp(-x*(7+2*m)),t,a*q)
    def fanfare(t):
        for i,m in enumerate((67,71,74,79)):
            x=tt(.55 if i==3 else .13);add(fx,np.tanh(1.6*sum(np.sin(2*np.pi*hz(m)*q*x)/q for q in(1,2,3,4)))*np.minimum(1,x/.01)*np.exp(-x*3),t+i*.1,.1)
    def fall(t):
        x=tt(.42);add(fx,np.sin(2*np.pi*sweep(1100-1700*x))*np.sin(np.pi*x/.42)**.5,t,.2);boom(t+.42);knock(t+.42,1.4)
    def smash(t):
        for m in(1900,2700,3300,4100,5200):
            x=tt(.5);add(fx,np.sin(2*np.pi*m*x)*np.exp(-x*rng.uniform(9,18)),t+rng.uniform(0,.09),.12)
        add(fx,cut(noise(.3),3000,"high")*np.exp(-tt(.3)*16),t,.5)
    def horn(t):
        for i,f in enumerate((311,294,277,262)):
            x=tt(.5 if i==3 else .2);add(fx,np.tanh(2*np.sin(2*np.pi*f*x+(.6*np.sin(2*np.pi*6*x) if i==3 else 0)))*np.minimum(1,x/.02)*np.minimum(1,(x[-1]-x)/.04),t+i*.22,.14)
    def cluck(t):
        for i in range(4):
            x=tt(.08 if i<3 else .22);add(fx,np.tanh(3*np.sin(2*np.pi*sweep(620+500*np.sin(np.pi*x/x[-1]))))*np.sin(np.pi*x/x[-1]),t+i*.12,.13)
    SFX=dict(boom=boom,ting=ting,scratch=scratch,cricket=lambda t:cricket(t,3),knock=lambda t:[knock(t+q,1.2) for q in(0,.13,.36,.49)],bite=lambda t:[bite(t+i*.28,.95) for i in range(3)],
             clang=lambda t:clang(t,.22),fanfare=fanfare,smash=smash,horn=horn,cluck=cluck,whoosh=lambda t:whoosh(t,.4,.5),click=lambda t:bite(t,.8),laugh=lambda t:crowd(t,1.0,.16))
    AUTO=dict(faint=fall,shake=boom,zoom=boom,door=fanfare,scratch=scratch)
    AUTO["break"]=smash
    boom(0)
    for s in tl["sh"]:
        for e in s["ev"]:
            if e["type"] in AUTO:AUTO[e["type"]](e["t"])
            if e["type"]=="slipper":whoosh(e["t"],.85,.7);knock(e["t"]+.85,1.5);boom(e["t"]+.85)
            if e["type"]=="dark":
                SFX["click"](e["t"])
                if "end" in e:SFX["click"](e["end"])
            if e.get("sfx"):SFX[e["sfx"]](e["t"])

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
