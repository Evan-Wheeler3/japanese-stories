"""Synthesise the original Episode 1 sound effects (no third-party samples): a two-tone doorbell and a door opening.
Writes 16-bit mono WAVs to engine/public/sfx/ (gitignored, regenerated in CI)."""
import math, pathlib, random, struct, wave
RATE = 44100
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'sfx'

def write(name, samples):
    OUT.mkdir(parents=True, exist_ok=True)
    peak = max(1e-9, max(abs(s) for s in samples))
    with wave.open(str(OUT / name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(s / peak * 0.8 * 32767)) for s in samples))

def chime(freq, start, length, total):
    out = [0.0] * total
    for i in range(int(length * RATE)):
        t = i / RATE
        env = min(1.0, t / 0.004) * math.exp(-t * 2.6)
        v = (math.sin(2 * math.pi * freq * t) + 0.35 * math.sin(2 * math.pi * freq * 2.01 * t) * math.exp(-t * 5)
             + 0.15 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 9))
        j = int(start * RATE) + i
        if j < total: out[j] += env * v
    return out

def doorbell():
    total = int(2.2 * RATE)
    a, b = chime(659.25, 0.0, 1.6, total), chime(523.25, 0.55, 1.6, total)  # E5 then C5: "ding-dong"
    return [x + y for x, y in zip(a, b)]

def door_open():
    rnd = random.Random(7)
    total = int(1.2 * RATE); out = [0.0] * total; lp = 0.0
    for i in range(total):
        t = i / RATE
        click = math.exp(-((t - 0.02) / 0.006) ** 2) * math.sin(2 * math.pi * 1800 * t) if t < 0.06 else 0.0   # latch
        click += 0.6 * math.exp(-((t - 0.09) / 0.008) ** 2) * math.sin(2 * math.pi * 1200 * t) if t < 0.14 else 0.0
        lp += 0.04 * (rnd.uniform(-1, 1) - lp)                                                          # soft air/swing
        swing = lp * 3 * math.sin(math.pi * min(1, max(0, (t - 0.1) / 1.0))) if t > 0.1 else 0.0
        out[i] = click + swing
    return out

if __name__ == '__main__':
    write('doorbell.wav', doorbell()); write('door-open.wav', door_open())
    print(f'wrote doorbell.wav and door-open.wav to {OUT}')
