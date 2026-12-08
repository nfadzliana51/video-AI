"""Generate original music + SFX by code and mix with the footage's ambient sound.

Reads src/timeline.json (same cue frames the visuals use), writes:
  audio/stems/{music,sfx,ambient}.wav  (editable stems)
  audio/mix_raw.wav                    (pre-loudness)
  public/audio/mix.wav                 (normalised mix used by Remotion)
Only numpy + ffmpeg are needed. No samples, no third-party music.
"""
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
TL = json.loads((ROOT / "src/timeline.json").read_text())
SR = 48000
FPS = TL["fps"]
DUR = TL["durationInFrames"] / FPS
N = int(round(DUR * SR))
rng = np.random.default_rng(7)


def sec(f):
    return f / FPS


def seg(i):
    return next(s for s in TL["segments"] if s["id"] == i)


def write_wav(path, x):
    path.parent.mkdir(parents=True, exist_ok=True)
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.reshape(-1).tobytes())


def add(buf, t, sig, gain=1.0):
    i = int(round(t * SR))
    if i >= len(buf):
        return
    if sig.ndim == 1:
        sig = np.stack([sig, sig], 1)
    j = min(len(buf), i + len(sig))
    if i < 0:
        sig = sig[-i:]
        i = 0
    buf[i:j] += sig[: j - i] * gain


def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def band_noise(n, lo, hi):
    """White noise band-limited with an FFT mask (no scipy needed)."""
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def note_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------- MUSIC (original, 120 BPM) ----------------
BPM = 120
BEAT = 60 / BPM
music = np.zeros((N, 2))

S3 = sec(seg("S3_intro")["from"])        # groove starts on first card
S8 = sec(seg("S8_takeaway")["from"])     # strip down for takeaway
S9 = sec(seg("S9_endcard")["from"])      # full groove on end card
END_FADE = DUR - 1.6

# A-minor-ish loop: Am  F  C  G  (one bar each)
chords = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
roots = [45, 41, 36, 43]


def pad_tone(freqs, n):
    t = np.arange(n) / SR
    y = np.zeros(n)
    for fq in freqs:
        for k, amp in [(1, 1.0), (2, 0.35), (3, 0.15), (4, 0.06)]:
            for det in (-0.12, 0.12):
                y += amp * np.sin(2 * np.pi * fq * k * (1 + det / 100) * t + rng.uniform(0, 6.28))
    a = np.minimum(1, t / 0.25) * np.minimum(1, (n / SR - t) / 0.3)
    return y * a / (len(freqs) * 3)


bar = 4 * BEAT
nbars = int(np.ceil(DUR / bar))
for b in range(nbars):
    t0 = b * bar
    c = chords[b % 4]
    n = int(bar * SR)
    p = pad_tone([note_hz(m) for m in c], n)
    add(music, t0, p, 0.10)

# beats
kick_n = int(0.35 * SR)
tk = np.arange(kick_n) / SR
kick = np.sin(2 * np.pi * np.cumsum(45 + 75 * np.exp(-tk / 0.04)) / SR) * env(kick_n, 0.002, 0.12)
hat = band_noise(int(0.05 * SR), 7000, 16000) * env(int(0.05 * SR), 0.001, 0.012)
clap = band_noise(int(0.18 * SR), 900, 5000) * env(int(0.18 * SR), 0.002, 0.05)

nbeats = int(DUR / BEAT) + 1
for i in range(nbeats):
    t = i * BEAT
    full = (S3 <= t < S8) or (t >= S9 and t < END_FADE)
    # hats throughout (lighter during hook), off-beat 8ths
    add(music, t + BEAT / 2, hat, 0.10 if full else 0.06)
    if full:
        add(music, t, kick, 0.55)
        if i % 2 == 1:
            add(music, t, clap, 0.16)
    # bass: root 8th plucks when groove is on
    if full:
        r = roots[int(t // bar) % 4]
        for h in (0, BEAT / 2):
            bn = int(0.22 * SR)
            tb = np.arange(bn) / SR
            bs = (np.sin(2 * np.pi * note_hz(r) * tb) + 0.3 * np.sin(2 * np.pi * note_hz(r) * 2 * tb)) * env(bn, 0.004, 0.12)
            add(music, t + h, bs, 0.28)

# fade-in at start, fade-out at end
tt = np.arange(N) / SR
music *= np.minimum(1, tt / 0.3)[:, None]
music *= np.clip((DUR - tt) / (DUR - END_FADE), 0, 1)[:, None] ** 1.5

# ---------------- SFX (same cue frames as visuals) ----------------
sfx = np.zeros((N, 2))
cues = TL["cues"]

for f in cues["whoosh"]:
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    nz = band_noise(n, 300, 9000)
    shape = np.sin(np.pi * t / t[-1]) ** 2
    # pseudo sweep: mix of low and high band, crossfaded
    hi = band_noise(n, 2500, 10000)
    w = nz * (1 - t / t[-1]) * 0.6 + hi * (t / t[-1]) * 0.6
    add(sfx, sec(f) - 0.21, w * shape, 0.22)

for f in cues["pop"]:
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * np.cumsum(520 + 500 * np.exp(-t / 0.015)) / SR) * env(n, 0.001, 0.03)
    add(sfx, sec(f), pop, 0.30)

for f in cues["click"]:
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    clk = (np.sin(2 * np.pi * 2200 * t) * 0.6 + band_noise(n, 3000, 9000) * 0.4) * env(n, 0.0005, 0.006)
    add(sfx, sec(f), clk, 0.22)

for r in cues["riser"]:
    t0, t1 = sec(r["start"]), sec(r["end"])
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    fr = 200 + 900 * (t / t[-1]) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.3
    nz = band_noise(n, 1500, 12000) * 0.7
    add(sfx, t0, (tone + nz) * (t / t[-1]) ** 2, 0.20)

for f in cues["impact"]:
    n = int(1.0 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.05)) / SR) * env(n, 0.002, 0.35)
    crack = band_noise(n, 800, 8000) * env(n, 0.001, 0.05)
    add(sfx, sec(f) - 0.08, boom * 0.8 + crack * 0.3, 0.35)

# ---------------- AMBIENT (original footage sound, low bed) ----------------
amb = np.zeros((N, 2))
for s in TL["segments"]:
    if s["type"] != "footage":
        continue
    d = s["dur"] / FPS
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", str(s["srcStart"]), "-t", str(d), "-i",
         str(ROOT / f"public/footage/{s['clip']}.mp4"), "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype="<f4").reshape(-1, 2).copy()
    fade = int(0.04 * SR)
    ramp = np.linspace(0, 1, fade)[:, None]
    a[:fade] *= ramp
    a[-fade:] *= ramp[::-1]
    add(amb, sec(s["from"]), a, 1.1)

write_wav(ROOT / "audio/stems/music.wav", music)
write_wav(ROOT / "audio/stems/sfx.wav", sfx)
write_wav(ROOT / "audio/stems/ambient.wav", amb)

mix = music * 0.9 + sfx + amb
write_wav(ROOT / "audio/mix_raw.wav", mix * 0.5)

# Loudness: -14 LUFS integrated, true peak <= -1.5 dBTP (two-pass loudnorm, linear)
src = str(ROOT / "audio/mix_raw.wav")
out = str(ROOT / "public/audio/mix.wav")
p1 = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af",
                     "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                    capture_output=True, text=True).stderr
m = json.loads(p1[p1.rindex("{"): p1.rindex("}") + 1])
af = ("loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:"
      f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
print("wrote", out, "| first-pass input I:", m["input_i"], "TP:", m["input_tp"])
