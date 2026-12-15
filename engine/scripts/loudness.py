#!/usr/bin/env python3
"""Normalise a rendered video's loudness for upload (video stream copied, audio gain only).

Measures integrated loudness (EBU R128), applies one fixed gain to reach the target, and caps peaks with a
limiter (about -1.4 dBFS). One gain for the whole file, so the balance of voices, music and SFX is unchanged;
only the loudest instants are limited.
Usage: python3 scripts/loudness.py in.mp4 out.mp4 [--target -16]
"""
import argparse, json, re, subprocess, sys

def measure(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return json.loads(re.findall(r'\{[^{}]*\}', err)[-1])

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--target', type=float, default=-16.0)
a = ap.parse_args()
before = float(measure(a.src)['input_i'])
# The limiter shaves the loudest speech peaks, which lowers the result a little; nudge the gain and redo (at most 4 tries).
# If AAC encoding overshoots the limiter (true peak above -1 dBTP), lower the ceiling and redo (Episode 8: speech transients
# at +13 dB gain came out at -0.3 dBTP). Files that already land under -1 dBTP are processed exactly as before.
gain, limit = a.target - before, 0.85
for _ in range(8):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-c:v', 'copy', '-af', f'volume={gain:.2f}dB,alimiter=limit={limit:.3f}:level=disabled',
                    '-c:a', 'aac', '-b:a', '192k', a.dst], check=True)
    after = measure(a.dst)
    miss = a.target - float(after['input_i'])
    if abs(miss) > 0.5: gain += miss; continue
    if float(after['input_tp']) > -1.0 and limit > 0.6: limit *= 0.9; continue
    break
print(f'{a.dst}: {before:.1f} -> {float(after["input_i"]):.1f} LUFS (gain {gain:+.1f} dB), true peak {float(after["input_tp"]):.1f} dBTP')
if abs(float(after['input_i']) - a.target) > 1.0 or float(after['input_tp']) > -0.5: sys.exit('loudness or peak off target')
