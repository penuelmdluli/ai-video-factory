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

    # A shot can turn the music down: 0 is silence, 1 is normal.
    gain = np.ones(N)
    for s in tl["sh"]:
        gain[int(s["a"] * SR):int(s["b"] * SR)] = s.get("music", 1)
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
        if s["i"]: whoosh(s["a"] - 0.12, 0.25, 0.3)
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
    def growl(t,d=.8,g=.5):
        x=tt(d);y=np.tanh(3*np.sin(2*np.pi*sweep(62+22*np.sin(np.pi*x/d)+6*np.sin(2*np.pi*23*x))))+.5*band(noise(d),120,900)*np.abs(np.sin(2*np.pi*27*x));add(fx,y*np.sin(np.pi*x/d)**.8,t,g)
    def bark(t,g=.24):
        x=tt(.17);add(fx,(np.tanh(3*np.sin(2*np.pi*sweep(520-1500*x)))+.5*band(noise(.17),500,2500))*np.sin(np.pi*x/.17)**.6,t,g)
    def buzz(t,d=.9,g=.2):
        x=tt(d);add(fx,np.tanh(2*np.sin(2*np.pi*sweep(210+30*np.sin(2*np.pi*3*x))))*np.sin(np.pi*x/d)**.5,t,g)
    def snore(t,g=.4):
        x=tt(.9);add(fx,(band(noise(.9),90,700)+np.sin(2*np.pi*55*x))*np.abs(np.sin(2*np.pi*16*x))*np.sin(np.pi*x/.9)**2,t,g)
    def splat(t,g=.6):
        x=tt(.3);add(fx,band(noise(.3),200,1800)*np.exp(-x*16)+.6*np.sin(2*np.pi*sweep(240-500*x))*np.exp(-x*14),t,g)
    def whistle(t,g=.22):
        x=tt(.55);f=2600+1500*np.sin(2*np.pi*2.2*x)+900*x;add(fx,np.sin(2*np.pi*sweep(f))*np.sin(np.pi*x/.55)**.6,t,g)
    def plop(t,g=.5):
        x=tt(.12);add(fx,np.sin(2*np.pi*sweep(260+2600*x))*np.exp(-x*26),t,g)
    def spring(t,g=.25):
        x=tt(.6);add(fx,np.sin(2*np.pi*sweep(300+500*x+90*np.sin(2*np.pi*14*x)))*np.exp(-x*5),t,g)
    def wow(t,g=.18):
        crowd(t,1.0,g)
    def sting(t,g=.13):
        for i,m in enumerate((72,72,79)):
            x=tt(.12 if i<2 else .4);add(fx,np.tanh(1.6*sum(np.sin(2*np.pi*hz(m)*n*x)/n for n in(1,2,3)))*np.minimum(1,x/.005)*np.exp(-x*7),t+i*.1,g)
    def crickets(t,g=0):
        cricket(t,3)
    def oneboom(t,g=0):
        boom(t)
    def oneting(t,g=0):
        ting(t)
    sounds=dict(whistle=whistle,bark=bark,buzz=buzz,snore=snore,splat=splat,plop=plop,spring=spring,wow=wow,sting=sting,crickets=crickets,boom=oneboom,ting=oneting,growl=lambda t,g=0:growl(t,.6,.4),knock=lambda t,g=0:knock(t,1.2),bite=lambda t,g=0:bite(t,.8),scratch=lambda t,g=0:scratch(t))
    sting(0);boom(0)
    # fx: [name, when, seconds after]; when is "start", "end" of the talking, or a line number counted from 0
    for s in tl["sh"]:
        said=[p for p in tl["ph"] if p["i"]==s["i"]]
        for name,when,off in s.get("fx",[]):
            at=s["a"] if when=="start" else said[-1]["b"] if when=="end" else said[when]["a"]
            sounds[name](max(0,at+off))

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
