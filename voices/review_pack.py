#!/usr/bin/env python3
"""Fluent-review pack for an episode (Episode 6 on): REVIEW-SHEET.md in the episode folder from its kana drafts, and an MP3
of every story line then every recap word (0.7 s apart) from the local VOICEVOX output.
usage: python3 voices/review_pack.py episodes/006-present 6 "Episode 6 title" [extra-notes.md]
"""
import json, pathlib, subprocess, sys, re, tempfile
ep_dir, n, title = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3]
extra = pathlib.Path(sys.argv[4]).read_text() if len(sys.argv) > 4 else ''
root = pathlib.Path(__file__).resolve().parent.parent
dlg = json.loads((ep_dir / 'dialogue.kana-draft.json').read_text()); rec = json.loads((ep_dir / 'recap.kana-draft.json').read_text())
reading = lambda s: re.sub(r'\{([^{}|]+)\|([^{}|]+)\}', r'\2', s)
mp3 = f'out/ep{n}/ep{n}-voices-review.mp3'
out = [f'# Episode {n} review sheet (fluent reviewer): {title}', '',
       f'Nothing below has been reviewed yet. Please mark each line OK or suggest a change (Japanese, reading, pitch accent, English, naturalness), then listen to {mp3} (all lines in order, then the 12 recap words). Questions are also in BRIEF.md.', '',
       '| # | Speaker | Japanese | Reading | English | Scene | OK / change |', '|---|---|---|---|---|---|---|']
out += [f"| {l['id']} | {l['speaker']} | {l['ja']} | {reading(l['jaRuby'])} | {l['en']} | {l['action']} | |" for l in dlg['lines']]
out += ['', '## Recap words (Yui)', '', '| # | Japanese | Reading | English | OK / change |', '|---|---|---|---|---|']
out += [f"| {l['id']} | {l['ja']} | {reading(l['jaRuby'])} | {l['en']} | |" for l in rec['lines']]
(ep_dir / 'REVIEW-SHEET.md').write_text('\n'.join(out) + '\n' + (('\n' + extra) if extra else ''))
wavs = [root / f'engine/public/audio/ep{n}/line-{l["id"]:03d}.wav' for l in dlg['lines']] + [root / f'engine/public/audio/ep{n}-recap/line-{l["id"]:03d}.wav' for l in rec['lines']]
missing = [str(w) for w in wavs if not w.exists()]
if missing: sys.exit(f'missing audio: {missing[:3]}')
(root / f'out/ep{n}').mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    sil = pathlib.Path(d) / 'sil.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.7', sil], check=True)
    lst = pathlib.Path(d) / 'list.txt'
    lst.write_text(''.join(f"file '{w}'\nfile '{sil}'\n" for w in wavs))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ar', '24000', '-ac', '1', '-b:a', '96k', root / mp3], check=True)
print('wrote', ep_dir / 'REVIEW-SHEET.md', 'and', mp3)
