#!/usr/bin/env python3
"""Generate the opencode-sounds WAV files (stdlib only, no dependencies).

Each sound is synthesized from a couple of sine notes with a soft attack,
gentle decay and a click-free release, normalized to a modest -10 dBFS so it
feels pleasant instead of startling.
"""
import wave
import math
import struct
import os

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sounds")
os.makedirs(OUT, exist_ok=True)


def envelope(t, dur):
    atk = min(1.0, t / 0.006)
    if t > dur:
        return 0.0
    decay = math.exp(-5.0 * t / dur)
    rel = min(1.0, (dur - t) / 0.030)
    return atk * decay * rel


def render(path, notes, peak=0.32):
    total = max(s + d for _, s, d, _ in notes) + 0.06
    n = int(total * SR)
    buf = [0.0] * n
    for freq, start, dur, amp in notes:
        si = int(start * SR)
        di = int(dur * SR)
        for i in range(di):
            j = si + i
            if j >= n:
                break
            t = i / SR
            e = envelope(t, dur)
            v = math.sin(2 * math.pi * freq * t)
            v += 0.22 * math.sin(2 * math.pi * freq * 2 * t)
            v += 0.10 * math.sin(2 * math.pi * freq * 3 * t)
            buf[j] += amp * e * v
    m = max(1e-9, max(abs(x) for x in buf))
    sc = peak / m
    with wave.open(path, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x * sc)) * 32767)) for x in buf))


render(os.path.join(OUT, "complete.wav"), [(880.0, 0.00, 0.14, 1.0), (1318.51, 0.08, 0.40, 0.90)])
render(os.path.join(OUT, "error.wav"), [(311.13, 0.00, 0.22, 1.0), (233.08, 0.16, 0.42, 0.88)])
render(os.path.join(OUT, "ask.wav"), [(523.25, 0.00, 0.13, 0.95), (783.99, 0.06, 0.30, 0.85)])
print("generated:", sorted(os.listdir(OUT)))
