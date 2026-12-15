"""Synthesise the original sound effects (no third-party samples): Episode 1 doorbell and door; Episode 2 shop chime, automatic door, register beep and coins; Episode 4 rain; Episode 5 thermometer beep and bag rustle.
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

def store_chime():
    # Episode 2 shop-entry chime: an original rising three-note arpeggio (G5, B5, D6), soft and short.
    total = int(2.0 * RATE)
    notes = [chime(f, s, 1.4, total) for f, s in ((783.99, 0.0), (987.77, 0.16), (1174.66, 0.32))]
    return [sum(v) for v in zip(*notes)]

def auto_door():
    # Episode 2 automatic sliding door: a soft motor hum with a filtered-air swell, no latch.
    rnd = random.Random(11)
    total = int(1.0 * RATE); out = [0.0] * total; lp = 0.0
    for i in range(total):
        t = i / RATE
        env = math.sin(math.pi * min(1, t / 0.9)) ** 2
        lp += 0.05 * (rnd.uniform(-1, 1) - lp)
        out[i] = env * (2.5 * lp + 0.25 * math.sin(2 * math.pi * 110 * t) + 0.12 * math.sin(2 * math.pi * 220 * t))
    return out

def register_beep():
    # Episode 2 register scanner: one short, clean high beep.
    total = int(0.3 * RATE)
    return [math.sin(2 * math.pi * 2400 * (i / RATE)) * min(1, i / 200, (int(0.14 * RATE) - i) / 400) if i < int(0.14 * RATE) else 0.0 for i in range(total)]

def thermometer():
    # Episode 5 digital thermometer: two short, soft high beeps ("pi-pi").
    total, out = int(0.5 * RATE), []
    for i in range(total):
        t = i / RATE
        v = 0.0
        for a in (0.0, 0.16):
            if a <= t < a + 0.09: v += math.sin(2 * math.pi * 3100 * (t - a)) * min(1, (t - a) / 0.004, (a + 0.09 - t) / 0.01)
        out.append(v)
    return out

def rustle():
    # Episode 5: Momo wriggling in Haru's bag (ゴソゴソ): bursts of soft filtered noise.
    rnd, total, lp, out = random.Random(5), int(1.4 * RATE), 0.0, []
    for i in range(total):
        t = i / RATE
        env = max(0.0, math.sin(math.pi * ((t * 5.0) % 1))) ** 2 * min(1, (1.4 - t) / 0.2)
        lp += 0.18 * (rnd.uniform(-1, 1) - lp)
        out.append(env * lp)
    return out

def coins():
    # Episode 2 coins set down on the counter: three small metallic clinks.
    total = int(0.8 * RATE); out = [0.0] * total
    for start, f in ((0.0, 3100), (0.09, 3700), (0.21, 2900)):
        for i in range(int(0.35 * RATE)):
            t = i / RATE; j = int(start * RATE) + i
            if j < total: out[j] += math.exp(-t * 22) * (math.sin(2 * math.pi * f * t) + 0.5 * math.sin(2 * math.pi * f * 2.76 * t))
    return out

def rain(seconds=12.0):
    # soft steady rain: low-passed noise with a slow swell and a few random drops; fades at both ends so it can be faded in Remotion
    random.seed(7)
    n = int(seconds * RATE); out = []; lp = 0.0; lp2 = 0.0
    drops = sorted(random.randrange(n) for _ in range(int(seconds * 14)))
    di = 0; drop_env = 0.0
    for i in range(n):
        x = random.uniform(-1, 1)
        lp += 0.18 * (x - lp); lp2 += 0.5 * (lp - lp2)
        while di < len(drops) and drops[di] <= i: drop_env = random.uniform(0.3, 0.7); di += 1
        drop_env *= 0.9965
        swell = 0.85 + 0.15 * math.sin(2 * math.pi * i / RATE / 5.3)
        edge = min(1.0, i / (0.8 * RATE), (n - i) / (0.8 * RATE))
        out.append((0.55 * lp2 * swell + 0.25 * drop_env * random.uniform(-1, 1)) * edge)
    return out

def twinkle():
    # a rising sparkle of five soft bells (a present opening), C6 E6 G6 C7 E7
    total = int(1.8 * RATE)
    notes = [1046.5, 1318.5, 1568.0, 2093.0, 2637.0]
    parts = [chime(f, i * 0.07, 1.2, total) for i, f in enumerate(notes)]
    return [sum(p[i] for p in parts) * 0.6 for i in range(total)]

def simmer(seconds=3.2):
    # a pot simmering: soft low noise with random bubble pops (seeded, so it is the same every run)
    rnd = random.Random(11); n = int(seconds * RATE); out = [0.0] * n; lp = 0.0
    for i in range(n):
        lp += 0.04 * (rnd.uniform(-1, 1) - lp); out[i] = 0.25 * lp
    for _ in range(int(seconds * 9)):
        at, f, ln = rnd.uniform(0, seconds - 0.1), rnd.uniform(180, 420), 0.05
        for j in range(int(ln * RATE)):
            k = int(at * RATE) + j
            if k < n: out[k] += math.sin(2 * math.pi * f * (1 + j / RATE * 6) * j / RATE) * math.exp(-j / RATE * 60) * 0.6
    edge = int(0.3 * RATE)
    return [v * min(1.0, i / edge, (n - i) / edge) for i, v in enumerate(out)]

def firework(seconds=2.4):
    # a soft distant firework: a low muffled boom, then a sparse crackle (seeded); kept gentle for a learning video
    rnd = random.Random(23); n = int(seconds * RATE); out = [0.0] * n; lp = 0.0
    for i in range(int(0.9 * RATE)):
        tt = i / RATE; lp += 0.02 * (rnd.uniform(-1, 1) - lp)
        out[i] += (0.9 * math.sin(2 * math.pi * 55 * tt) + 2.5 * lp) * math.exp(-tt * 5.5) * min(1.0, tt / 0.01)
    for _ in range(40):
        at, ln = rnd.uniform(0.35, seconds - 0.2), 0.012
        amp = 0.35 * math.exp(-(at - 0.35) * 1.6)
        for j in range(int(ln * RATE)):
            k = int(at * RATE) + j
            if k < n: out[k] += rnd.uniform(-1, 1) * amp * math.exp(-j / RATE * 300)
    edge = int(0.2 * RATE)
    return [v * min(1.0, (n - i) / edge) for i, v in enumerate(out)]

if __name__ == '__main__':
    write('doorbell.wav', doorbell()); write('door-open.wav', door_open())
    write('store-chime.wav', store_chime()); write('auto-door.wav', auto_door())
    write('register-beep.wav', register_beep()); write('coins.wav', coins())
    write('rain.wav', rain())
    write('thermometer.wav', thermometer()); write('rustle.wav', rustle())
    write('twinkle.wav', twinkle()); write('simmer.wav', simmer()); write('firework.wav', firework())
    print(f'wrote doorbell.wav, door-open.wav, store-chime.wav, auto-door.wav, register-beep.wav, coins.wav, rain.wav, thermometer.wav, rustle.wav, twinkle.wav, simmer.wav and firework.wav to {OUT}')
