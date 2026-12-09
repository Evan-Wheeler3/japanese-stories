"""Compose and synthesise the original background piano for Episode 1 (no samples, no third-party music).

A gentle F-major progression (Fmaj7 - Dm7 - Bbmaj7 - C) at 66 BPM: soft left-hand roots and a right-hand
arpeggio, with a simple top-line variation every few bars, synthesised with additive piano-like tones and
a light reverb. Writes engine/public/music/piano.wav (gitignored, regenerated in CI). The composition plays
it quietly and dips it further under every spoken line.
Usage: python3 scripts/make-music.py [seconds]
"""
import pathlib, sys, wave
import numpy as np

RATE = 44100
SECONDS = float(sys.argv[1]) if len(sys.argv) > 1 else 300.0
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'music'
BPM = 66
EIGHTH = 60 / BPM / 2
BAR = EIGHTH * 8

def midi_hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def tone(midi, length, vel):
    """Additive piano-like note: slightly stretched partials, faster decay for higher partials, soft attack."""
    f = midi_hz(midi)
    n = int(length * RATE)
    t = np.arange(n) / RATE
    out = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > RATE / 2.2: break
        decay = (0.9 + f / 900) * (1 + 0.55 * (k - 1))
        out += np.sin(2 * np.pi * fk * t + k) * np.exp(-t * decay) / k ** 1.4
    out *= np.minimum(1, t / 0.006)                                     # soft hammer
    out *= np.minimum(1, (length - t) / 0.08).clip(0, 1)                # damper at the end of the note
    return out * vel

# chords as midi numbers: (bass root, arpeggio tones)
F, Dm, Bb, C = (41, [65, 69, 72, 76]), (38, [62, 65, 69, 72]), (34, [62, 65, 69, 74]), (36, [60, 64, 67, 72])
PROGRESSION = [F, Dm, Bb, C]
PATTERN = [0, 1, 2, 3, 2, 1, 2, 1]               # arpeggio order across 8 eighth notes
TOP = [[None] * 8, [None, None, None, None, 77, None, None, None], [None] * 8, [None, None, 79, None, None, None, 76, None]]

def compose(total):
    rng = np.random.default_rng(3)
    mix = np.zeros(int((total + 4) * RATE))
    bars = int(total / BAR) + 1
    for b in range(bars):
        root, arp = PROGRESSION[b % 4]
        t0 = b * BAR
        def add(midi, start, length, vel):
            s = int(start * RATE); x = tone(midi, length, vel); mix[s:s + len(x)] += x[:len(mix) - s]
        add(root, t0, BAR * 0.98, 0.55)
        add(root + 7, t0 + EIGHTH * 4, BAR * 0.5, 0.3)
        for i, idx in enumerate(PATTERN):
            add(arp[idx], t0 + i * EIGHTH, EIGHTH * 2.5, 0.22 + rng.uniform(-0.04, 0.04) + (0.05 if i == 0 else 0))
        if (b // 4) % 2 == 1:                        # every other phrase: a simple top-line melody
            for i, m in enumerate(TOP[b % 4]):
                if m: add(m, t0 + i * EIGHTH, EIGHTH * 3, 0.26)
    return mix[:int(total * RATE)]

def reverb(x):
    n = int(1.6 * RATE)
    ir = np.random.default_rng(5).standard_normal(n) * np.exp(-np.arange(n) / RATE * 4.0)
    ir[0] = 0
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:len(x)]
    return x + 0.012 * wet

if __name__ == '__main__':
    audio = reverb(compose(SECONDS))
    audio *= 0.5 / np.max(np.abs(audio))
    fade = int(2 * RATE); audio[:fade] *= np.linspace(0, 1, fade); audio[-fade:] *= np.linspace(1, 0, fade)
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / 'piano.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((audio * 32767).astype('<i2').tobytes())
    print(f'wrote {OUT / "piano.wav"} ({SECONDS:.0f} s)')
