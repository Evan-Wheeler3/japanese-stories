"""Original background music for Episode 2 (no samples, no third-party music): a light, bouncy tune in the
Japanese yo pentatonic scale (D E G A B), played on a synthesised plucked string (koto-like, Karplus-Strong)
over soft piano-like bass notes, at 96 BPM. Writes engine/public/music/konbini.wav (gitignored, regenerated).
The composition plays it quietly and dips it further under every spoken line, as in Episode 1.
Usage: python3 scripts/make-music-ep2.py [seconds]
"""
import pathlib, sys, wave
import numpy as np

RATE = 44100
SECONDS = float(sys.argv[1]) if len(sys.argv) > 1 else 60.0
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'music'
BPM = 96
EIGHTH = 60 / BPM / 2
BAR = EIGHTH * 8
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def pluck(midi, length, vel, seed):
    """Karplus-Strong plucked string with a bright attack and gentle decay."""
    rng = np.random.default_rng(seed)
    f = hz(midi); n = int(length * RATE); period = max(2, int(RATE / f))
    buf = rng.uniform(-1, 1, period); out = np.zeros(n)
    for i in range(n):
        j = i % period
        out[i] = buf[j]
        buf[j] = 0.996 * 0.5 * (buf[j] + buf[(j + 1) % period])
    t = np.arange(n) / RATE
    return out * np.minimum(1, (length - t) / 0.05).clip(0, 1) * vel

def soft(midi, length, vel):
    f = hz(midi); t = np.arange(int(length * RATE)) / RATE
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k)) / k ** 1.5 for k in range(1, 5))
    return x * np.minimum(1, t / 0.01) * np.minimum(1, (length - t) / 0.1).clip(0, 1) * vel

# yo scale, D E G A B (MIDI 62 64 67 69 71, 74 76 79)
MELODY = [  # one entry per eighth note across 4 bars; None = rest
    [74, None, 71, 69, 71, None, 74, None], [76, 74, 71, None, 69, None, 67, None],
    [69, None, 71, 74, 76, None, 74, 71], [69, None, 67, None, 69, None, None, None],
]
BASS = [50, 47, 43, 45]  # D, B, G, A
def compose(total):
    mix = np.zeros(int((total + 3) * RATE)); seed = 0
    def add(x, start):
        s = int(start * RATE); mix[s:s + len(x)] += x[:len(mix) - s]
    for b in range(int(total / BAR) + 1):
        t0 = b * BAR
        add(soft(BASS[b % 4], BAR * 0.9, 0.5), t0)
        add(soft(BASS[b % 4] + 7, BAR * 0.4, 0.25), t0 + EIGHTH * 4)
        phrase = MELODY[b % 4] if (b // 4) % 2 == 0 else [m - 5 if m and m - 5 in (62, 64, 67, 69, 71, 74) else m for m in MELODY[(b + 2) % 4]]
        for i, m in enumerate(phrase):
            if m:
                seed += 1; add(pluck(m, EIGHTH * 3, 0.35, seed), t0 + i * EIGHTH)
        for i in (2, 6):  # off-beat pluck chords keep it bouncy
            seed += 1; add(pluck(BASS[b % 4] + 24, EIGHTH, 0.12, seed), t0 + i * EIGHTH)
    return mix[:int(total * RATE)]

if __name__ == '__main__':
    audio = compose(SECONDS)
    audio *= 0.5 / np.max(np.abs(audio))
    fade = int(2 * RATE); audio[:fade] *= np.linspace(0, 1, fade); audio[-fade:] *= np.linspace(1, 0, fade)
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / 'konbini.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((audio * 32767).astype('<i2').tobytes())
    print(f'wrote {OUT / "konbini.wav"} ({SECONDS:.0f} s)')
