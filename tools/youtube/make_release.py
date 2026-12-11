"""Draft episodes/<dir>/RELEASE.json from the episode's PUBLISH.md, for publish.py.

  python3 tools/youtube/make_release.py episodes/004-umbrella --date 2026-12-17 --timezone America/New_York

RELEASE.json is written with "approved": false. Only the owner flips it to true (or tells the agent to,
quoting their approval); publish.py refuses to upload anything that is not approved.
Shorts get the following days at the same time, skipping the episode days (Wednesday, Thursday).
"""
import argparse, datetime as dt, json, os, re, subprocess, sys
from zoneinfo import ZoneInfo

EPISODE_DAYS = {2, 3}  # Monday=0: Wednesday and Thursday are episode days (docs/CHANNEL.md)


def sections(md):
    """'## Heading (anything)' -> section text, keyed by the heading's first word(s) before any '('."""
    out = {}
    for m in re.finditer(r'^## (.+?)\n(.*?)(?=^## |\Z)', md, re.S | re.M):
        out[m.group(1).split('(')[0].strip().lower()] = m.group(2)
    return out


def fences(text):
    return [b.strip('\n') for b in re.findall(r'```[^\n]*\n(.*?)```', text, re.S)]


def tags_of(block):
    return [t.strip() for t in block.replace('\n', ',').split(',') if t.strip()]


def table_rows(text):
    rows = []
    for line in text.splitlines():
        if not line.startswith('|') or set(line) <= set('|-: '):
            continue
        cells = [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', line.strip())[1:-1]]
        rows.append(cells)
    return rows[1:] if rows else []  # drop the header row


def parse_publish(md):
    s = sections(md)
    title_block = fences(s.get('title', ''))
    if not title_block:
        raise ValueError('PUBLISH.md has no fenced ## Title block')
    title = title_block[0].splitlines()[0].strip()
    desc = fences(s.get('description', ''))
    tags = fences(s.get('tags', ''))
    if not desc or not tags:
        raise ValueError('PUBLISH.md needs fenced ## Description and ## Tags blocks')
    shorts_sec = s.get('shorts', '')
    rows = table_rows(shorts_sec)
    show = title.split('|')[-1].strip()
    shorts = []
    for r in rows:
        n = int(r[0])
        yt = r[4] if len(r) > 4 and r[4] else f'Japanese Listening Practice | {show} Pt.{n}'
        shorts.append({'n': n, 'hook': r[3], 'title': yt})
    st = re.search(r'Shorts tags:\s*```[^\n]*\n(.*?)```', shorts_sec, re.S)
    pins = re.findall(r'^\d+\. `(.+?)`', shorts_sec, re.M)
    return {'title': title, 'description': desc[0], 'tags': tags_of(tags[0]),
            'shorts': shorts, 'shorts_tags': tags_of(st.group(1)) if st else tags_of(tags[0]), 'pinned': pins}


def short_days(start, count):
    days, d = [], start
    while len(days) < count:
        d += dt.timedelta(days=1)
        if d.weekday() not in EPISODE_DAYS:
            days.append(d)
    return days


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def duration(rel_path):
    """Seconds of a local render (to check later that CI uploads the same cut), or None."""
    path = os.path.join(ROOT, rel_path)
    if not os.path.isfile(path):
        return None
    try:
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                           capture_output=True, text=True, check=True)
        return round(float(r.stdout.strip()), 2)
    except (OSError, subprocess.CalledProcessError, ValueError):
        return None


def build(ep_dir, date, time, tz, playlist='', shorts_after=None):
    md = open(os.path.join(ep_dir, 'PUBLISH.md'), encoding='utf-8').read()
    p = parse_publish(md)
    num = int(re.match(r'(\d+)', os.path.basename(os.path.normpath(ep_dir))).group(1))
    zone = ZoneInfo(tz)
    hh, mm = (int(x) for x in time.split(':'))
    at = lambda d: dt.datetime(d.year, d.month, d.day, hh, mm, tzinfo=zone).isoformat()
    day = dt.date.fromisoformat(date)
    pins = p['pinned']
    rel = {
        'episode': num,
        'approved': False,
        'approved_note': 'Set to true only with the owner\'s approval, quoting it here.',
        'timezone': tz,
        'playlist_id': playlist,
        'video': {'file': f'out/episode{num}-final-1080p.mp4', 'thumbnail': f'out/ep{num}-thumb/thumbnail.png',
                  'title': p['title'], 'description': p['description'], 'tags': p['tags'], 'publish_at': at(day)},
        'shorts': [{'file': f'out/shorts/ep{num}-short-{s["n"]}.mp4', 'title': s['title'],
                    'description': f'{s["hook"]}\nFull episode: {{EPISODE_URL}}\n#shorts #LearnJapanese',
                    'tags': p['shorts_tags'], 'publish_at': at(d), 'pinned_comment': pins[i] if i < len(pins) else ''}
                   for i, (s, d) in enumerate(zip(p['shorts'], short_days(dt.date.fromisoformat(shorts_after) if shorts_after else day, len(p['shorts']))))],
    }
    for it in [rel['video']] + rel['shorts']:
        it['duration_s'] = duration(it['file'])
    return rel


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('episode_dir')
    ap.add_argument('--date', required=True, help='episode release day, YYYY-MM-DD')
    ap.add_argument('--time', default='12:00')
    ap.add_argument('--timezone', required=True, help='IANA name, e.g. America/New_York')
    ap.add_argument('--shorts-after', help='start the Shorts on the first non-episode day after this date (default: the episode day)')
    ap.add_argument('--playlist', default='', help='playlist id to add the episode to (optional)')
    ap.add_argument('--force', action='store_true', help='overwrite an existing RELEASE.json')
    a = ap.parse_args(argv)
    out = os.path.join(a.episode_dir, 'RELEASE.json')
    if os.path.exists(out) and not a.force:
        sys.exit(f'{out} exists (use --force to redraft; that resets "approved" to false)')
    rel = build(a.episode_dir, a.date, a.time, a.timezone, a.playlist, a.shorts_after)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(rel, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f'wrote {out}: episode {rel["episode"]} at {rel["video"]["publish_at"]}, {len(rel["shorts"])} Shorts '
          f'({", ".join(s["publish_at"][:10] for s in rel["shorts"])}). Not approved yet.')


if __name__ == '__main__':
    main()
