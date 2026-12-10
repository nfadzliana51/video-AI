"""v12 audio: supplied ElevenLabs voice-over + supplied music file (or, without one, ORIGINAL generated event music) ducked under it + code-generated picture-reveal SFX (no footage sound).

Upbeat 125 BPM four-on-the-floor "expo / event" groove generated with numpy:
kick, claps, open hats, offbeat bass, bright chord stabs, 16th pluck arp,
sidechain pump, crashes on section starts, breakdown + riser into a drop on the end card.
Timing comes from src/timeline.json (music.gridOriginFrame, cues), the same file the visuals use.

Writes: audio/stems/music.wav, audio/mix_raw.wav, public/audio/mix.wav (-14 LUFS, TP <= -1.5 dBTP)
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
rng = np.random.default_rng(11)

BPM = TL["music"]["bpm"]
BEAT = 60 / BPM
BAR = 4 * BEAT
STEP = BEAT / 4  # 16th
ORIGIN = TL["music"]["gridOriginFrame"] / FPS  # a bar line sits here (start of design montage)
cues = TL["cues"]
BD0 = cues["breakdown"]["start"] / FPS
BD1 = cues["breakdown"]["end"] / FPS
DROP = cues["drop"] / FPS
END_FADE = DUR - 1.4


def write_wav(path, x):
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.reshape(-1).tobytes())


def add(buf, t, sig, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if sig.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    if i < 0:
        sig = sig[-i:]
        i = 0
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def env(n, a=0.003, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def band_noise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(freq, n, harmonics=10, bright=1.0):
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, harmonics + 1):
        if freq * k > 15000:
            break
        y += np.sin(2 * np.pi * freq * k * t) / (k ** (1.0 / bright))
    return y


# Sections (in seconds)
def section(t):
    if t >= END_FADE:
        return "outro"
    if t >= DROP:
        return "drop"
    if t >= BD0:
        return "breakdown"
    S3 = TL["segments"][2]["from"] / FPS
    if t >= S3:
        return "main"
    return "intro"


# Major, festive loop: F  C  Dm  Bb  (I-V-vi-IV in F) — generic progression, original voicing/patterns
chords = [[65, 69, 72], [60, 64, 67, 72], [62, 65, 69], [58, 62, 65, 70]]
roots = [41, 36, 38, 34]

music = np.zeros((N, 2))
pads = np.zeros((N, 2))  # pumped by sidechain

# grid: beats from before 0 so ORIGIN lands on a bar line
first_bar = ORIGIN - np.ceil(ORIGIN / BAR) * BAR
nbars = int(np.ceil((DUR - first_bar) / BAR)) + 1

kick_n = int(0.32 * SR)
tk = np.arange(kick_n) / SR
KICK = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-tk / 0.03)) / SR) * env(kick_n, 0.001, 0.11)
KICK += band_noise(kick_n, 2000, 6000) * env(kick_n, 0.0005, 0.004) * 0.3
CLAP = band_noise(int(0.2 * SR), 900, 6000) * env(int(0.2 * SR), 0.001, 0.06)
OHAT = band_noise(int(0.12 * SR), 6000, 16000) * env(int(0.12 * SR), 0.001, 0.045)
CHAT = band_noise(int(0.04 * SR), 8000, 16000) * env(int(0.04 * SR), 0.0005, 0.010)

kick_times = []
for b in range(nbars):
    t_bar = first_bar + b * BAR
    ci = (b % 4)
    for beat in range(4):
        t = t_bar + beat * BEAT
        if t < -BEAT or t > DUR:
            continue
        sec = section(t)
        if sec in ("main", "drop", "intro") and t >= 0:
            if sec != "intro" or beat in (0, 2):  # intro: half-time kick under the hook
                add(music, t, KICK, 0.62)
                kick_times.append(t)
            if sec != "intro" and beat in (1, 3):
                add(music, t, CLAP, 0.20, pan=0.05)
            add(music, t + BEAT / 2, OHAT, 0.14 if sec != "intro" else 0.09, pan=0.25)
            for q in (1, 3):
                add(music, t + q * STEP, CHAT, 0.06, pan=-0.3)
        if sec == "breakdown":
            # claps roll faster towards the drop
            if beat in (1, 3):
                add(music, t, CLAP, 0.10)
        # offbeat bass
        if sec in ("main", "drop") and t >= 0:
            bn = int(BEAT / 2 * 0.9 * SR)
            tb = np.arange(bn) / SR
            r = hz(roots[ci])
            bs = (np.sin(2 * np.pi * r * tb) + 0.35 * np.sin(2 * np.pi * 2 * r * tb) + 0.12 * saw(r, bn, 6)) * env(bn, 0.004, 0.16)
            add(music, t + BEAT / 2, bs, 0.30)
    # chord stabs: syncopated 16ths (0, 3, 6, 10, 12) per bar
    for st in (0, 3, 6, 10, 12):
        t = t_bar + st * STEP
        if t < 0 or t > DUR:
            continue
        sec = section(t)
        if sec in ("main", "drop"):
            n = int(0.16 * SR)
            y = sum(saw(hz(m), n, 12, 1.2) for m in chords[ci]) / len(chords[ci])
            add(music, t, y * env(n, 0.002, 0.07), 0.16, pan=(-0.2 if st % 2 else 0.2))
    # 16th pluck arp (main + drop)
    arp = chords[ci] + [chords[ci][0] + 12]
    for st in range(16):
        t = t_bar + st * STEP
        if t < 0 or t > DUR:
            continue
        sec = section(t)
        if sec in ("main", "drop", "breakdown"):
            n = int(STEP * 0.95 * SR)
            m = arp[st % len(arp)] + 12
            y = saw(hz(m), n, 5, 0.8) * env(n, 0.001, 0.05)
            add(music, t, y, 0.05 if sec != "breakdown" else 0.035, pan=(0.35 if st % 2 else -0.35))
    # warm pad every bar (all sections), pumped later
    n = int(BAR * SR)
    tp = np.arange(n) / SR
    pad = np.zeros(n)
    for m in chords[ci]:
        for det in (-0.15, 0.15):
            pad += saw(hz(m) * (1 + det / 100), n, 6, 0.7)
    pad *= np.minimum(1, tp / 0.08) * np.minimum(1, (BAR - tp) / 0.1)
    if t_bar + BAR > 0:
        add(pads, t_bar, pad / (len(chords[ci]) * 2), 0.07)

# sidechain pump on pads from each kick
pump = np.ones(N)
for t in kick_times:
    i = int(t * SR)
    n = int(BEAT * 0.9 * SR)
    curve = 1 - 0.6 * np.exp(-np.arange(n) / SR / 0.09)
    j = min(N, i + n)
    if i < N:
        pump[i:j] = np.minimum(pump[i:j], curve[: j - i])
music += pads * pump[:, None]

# crashes on section starts
for f in cues["crash"]:
    n = int(1.8 * SR)
    add(music, f / FPS, band_noise(n, 4000, 16000) * env(n, 0.001, 0.5), 0.12)

# riser + snare roll into the drop
n = int((BD1 - BD0) * SR)
tr = np.arange(n) / SR
prog = tr / tr[-1]
riser = band_noise(n, 1200, 14000) * prog ** 2 * 0.5 + np.sin(2 * np.pi * np.cumsum(180 + 900 * prog ** 2) / SR) * prog ** 2 * 0.25
add(music, BD0, riser, 0.55)
t = BD0
while t < BD1:
    p = (t - BD0) / (BD1 - BD0)
    step = BEAT if p < 0.5 else (BEAT / 2 if p < 0.8 else BEAT / 4)
    add(music, t, CLAP, 0.06 + 0.12 * p)
    t += step
# drop impact (part of the music)
n = int(1.2 * SR)
tt = np.arange(n) / SR
boom = np.sin(2 * np.pi * np.cumsum(40 + 70 * np.exp(-tt / 0.06)) / SR) * env(n, 0.002, 0.45)
add(music, DROP, boom, 0.45)

# final chord ring-out + fades
tt = np.arange(N) / SR
music *= np.minimum(1, tt / 0.15)[:, None]
fade = np.clip((DUR - tt) / (DUR - END_FADE), 0, 1)[:, None]
music *= fade ** 1.3

# v12: a supplied music file replaces the generated groove (same ducking and fades)
if TL["music"].get("file"):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(TL["music"].get("srcStart", 0)), "-i",
                          str(ROOT / TL["music"]["file"]), "-t", str(DUR + 0.5), "-ac", "2", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    trk = np.frombuffer(raw, dtype="<f4").reshape(-1, 2).astype(np.float64)
    music = np.zeros((N, 2))
    music[: min(N, len(trk))] = trk[:N]
    tt = np.arange(N) / SR
    music *= np.minimum(1, tt / 0.3)[:, None]
    music *= (np.clip((DUR - tt) / (DUR - END_FADE), 0, 1) ** 1.3)[:, None]

music = music / (np.abs(music).max() + 1e-9) * 0.9
write_wav(ROOT / "audio/stems/music.wav", music)

# ---------------- PICTURE-REVEAL SFX (v11): same frames as the visual flashes (cues.sfx) ----------------
def slap_sfx():
    # photo print landing: papery snap + soft low thump
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    snap = band_noise(n, 900, 6500) * env(n, 0.0005, 0.035)
    thump = np.sin(2 * np.pi * np.cumsum(70 + 110 * np.exp(-t / 0.025)) / SR) * env(n, 0.001, 0.07)
    return snap * 0.8 + thump * 0.7


def whoosh_sfx(pre=0.22, post=0.12):
    # air sweep that peaks on the cut; returns (signal, seconds before the cut it starts)
    n = int((pre + post) * SR)
    t = np.arange(n) / SR
    shape = np.where(t < pre, (t / pre) ** 2.2, np.exp(-(t - pre) / (post / 3)))
    lo = band_noise(n, 300, 2500) * shape
    hi = band_noise(n, 2500, 9000) * shape * np.clip(t / pre, 0, 1)
    return (lo * 0.7 + hi * 0.5), pre


def pop_sfx():
    # light bubbly pop for the moodboard tiles
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * np.cumsum(650 + 900 * (t / t[-1])) / SR) * env(n, 0.001, 0.025)
    click = band_noise(n, 3000, 9000) * env(n, 0.0003, 0.004)
    return tone * 0.8 + click * 0.3


sfx = np.zeros((N, 2))
sc = cues.get("sfx", {})
for k, f in enumerate(sc.get("slap", [])):
    add(sfx, f / FPS - 0.005, slap_sfx(), 1.0, pan=(-0.25, 0.25, 0.0)[k % 3])
for f in sc.get("whoosh", []):
    w, pre = whoosh_sfx()
    add(sfx, f / FPS - pre, w, 1.3)
for k, f in enumerate(sc.get("pop", [])):
    add(sfx, f / FPS, pop_sfx(), 0.9, pan=-0.3 if k % 2 == 0 else 0.3)
if np.abs(sfx).max() > 0:
    sfx = sfx / np.abs(sfx).max() * 0.9
write_wav(ROOT / "audio/stems/sfx.wav", sfx)

# ---------------- VOICE-OVER (v08): supplied recording, untouched except level/placement ----------------
vo_cfg = TL.get("vo")
if vo_cfg:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / vo_cfg["file"]), "-ac", "2", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    vo_src = np.frombuffer(raw, dtype="<f4").reshape(-1, 2)
    vo = np.zeros((N, 2))
    add(vo, vo_cfg["offsetFrames"] / FPS, vo_src)
    # sidechain envelope from the voice: fast attack (~25 ms), slow release (~350 ms)
    mono = np.abs(vo).mean(1)
    hop = 240  # 5 ms
    nb = N // hop
    frame_env = mono[: nb * hop].reshape(nb, hop).max(1)
    sm = np.zeros(nb)
    a_att, a_rel = np.exp(-1 / 5), np.exp(-1 / 70)
    for i in range(nb):
        prev = sm[i - 1] if i else 0.0
        c = a_att if frame_env[i] > prev else a_rel
        sm[i] = c * prev + (1 - c) * frame_env[i]
    active = np.clip(sm / 0.02, 0, 1)  # 0 = silence, 1 = speech
    duck_db = -14.0 if TL["music"].get("file") else -11.0
    gain = 10 ** ((duck_db * active) / 20)
    gain = np.repeat(gain, hop)
    gain = np.concatenate([gain, np.full(N - len(gain), gain[-1] if len(gain) else 1.0)])
    vo_rms = np.sqrt(np.mean(vo_src ** 2))
    mus_rms = np.sqrt(np.mean(music ** 2)) + 1e-9
    music_bed = music * (vo_rms / mus_rms) * (1.26 if TL["music"].get("file") else 1.0) * gain[:, None]
    # SFX sit under the voice: peak about 6 dB below the voice's peak, dipped a further 4 dB while it speaks
    sfx_gain = 10 ** ((-4.0 * active) / 20)
    sfx_gain = np.repeat(sfx_gain, hop)
    sfx_gain = np.concatenate([sfx_gain, np.full(N - len(sfx_gain), sfx_gain[-1] if len(sfx_gain) else 1.0)])
    sfx_bed = sfx * (np.abs(vo_src).max() * 0.5) * sfx_gain[:, None]
    write_wav(ROOT / "audio/stems/sfx_placed.wav", sfx_bed)
    write_wav(ROOT / "audio/stems/vo_placed.wav", vo)
    write_wav(ROOT / "audio/stems/music_ducked.wav", music_bed)
    mix = vo + music_bed + sfx_bed
else:
    mix = music + sfx * 0.3
write_wav(ROOT / "audio/mix_raw.wav", mix / (np.abs(mix).max() + 1e-9) * 0.7)
# remove stems from the previous version that are no longer used
for old in ("ambient.wav",):
    (ROOT / "audio/stems" / old).unlink(missing_ok=True)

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
print("wrote", out, "| input I:", m["input_i"], "TP:", m["input_tp"])
