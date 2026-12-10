"""Upload and schedule an approved episode and its Shorts on YouTube.

  python3 tools/youtube/publish.py episodes/004-umbrella --dry-run   # check everything, upload nothing
  python3 tools/youtube/publish.py episodes/004-umbrella             # needs YT_* secrets (docs/YOUTUBE-PUBLISHING.md)

Reads episodes/<dir>/RELEASE.json (drafted by make_release.py, approved by the owner).
Safe to run again: anything already on the channel with the same title is skipped, so after a quota stop
the next run carries on where this one ended.

Scheduling (private + publishAt) needs a Google-audited API project: until then YouTube locks API uploads
to private. Set YT_AUDITED=1 only once Google has approved the audit; without it the videos are uploaded
private with all their metadata and the summary lists the times to set in YouTube Studio.
"""
import argparse, datetime as dt, json, os, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from youtube_api import COST, ApiError, YouTube  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DAILY = 10000
THUMB_MAX = 2 * 1024 * 1024
TITLE_MAX, DESC_MAX, TAGS_MAX = 100, 5000, 500


def problems(rel, now, check_files=True):
    """Everything wrong with a release, as a list of messages (empty = fine)."""
    out = []
    items = [('episode', rel['video'])] + [(f'short {i + 1}', s) for i, s in enumerate(rel.get('shorts', []))]
    ep_at = None
    for name, it in items:
        t = it.get('title', '')
        if not t or len(t) > TITLE_MAX or '<' in t or '>' in t:
            out.append(f'{name}: title must be 1–{TITLE_MAX} characters without < or >')
        if len(it.get('description', '')) > DESC_MAX or '<' in it.get('description', '') or '>' in it.get('description', ''):
            out.append(f'{name}: description over {DESC_MAX} characters or contains < or >')
        if len(','.join(it.get('tags', []))) > TAGS_MAX:
            out.append(f'{name}: tags over {TAGS_MAX} characters in total')
        try:
            at = dt.datetime.fromisoformat(it['publish_at'])
            if at.tzinfo is None:
                out.append(f'{name}: publish_at needs a timezone offset')
            elif at <= now:
                out.append(f'{name}: publish_at {it["publish_at"]} is in the past')
            if name == 'episode':
                ep_at = at if at.tzinfo else None
            elif ep_at and at.tzinfo and at <= ep_at:
                out.append(f'{name}: goes public before the episode it links to')
        except (KeyError, ValueError):
            out.append(f'{name}: publish_at missing or not ISO 8601')
        f = os.path.join(ROOT, it['file'])
        if check_files and not os.path.isfile(f):
            out.append(f'{name}: file not found: {it["file"]}')
        elif check_files and it.get('duration_s'):
            got = probe_duration(f)
            if got is None or abs(got - it['duration_s']) > 0.25:
                out.append(f'{name}: {it["file"]} lasts {got} s, but the approved render lasted {it["duration_s"]} s')
    th = rel['video'].get('thumbnail')
    if th and check_files and not os.path.isfile(os.path.join(ROOT, th)):
        out.append(f'episode: thumbnail not found: {th}')
    titles = [it.get('title') for _, it in items]
    if len(set(titles)) != len(titles):
        out.append('titles must all differ (they are how re-runs find what is already uploaded)')
    return out


def probe_duration(path):
    try:
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                           capture_output=True, text=True, check=True)
        return float(r.stdout.strip())
    except (OSError, subprocess.CalledProcessError, ValueError):
        return None


def quota_needed(rel):
    n = 1 + len(rel.get('shorts', []))
    return n * COST['videos.insert'] + (COST['thumbnails.set'] if rel['video'].get('thumbnail') else 0) \
        + (COST['playlistItems.insert'] if rel.get('playlist_id') else 0) + 20  # ~20 for list calls


def utc(s):
    return dt.datetime.fromisoformat(s).astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def body(it, scheduled, episode_url=''):
    desc = it.get('description', '').replace('{EPISODE_URL}', episode_url or '(link added after the episode upload)')
    snippet = {'title': it['title'], 'description': desc, 'tags': it.get('tags', []), 'categoryId': '27',
               'defaultLanguage': 'en', 'defaultAudioLanguage': 'ja'}
    status = {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False, 'embeddable': True}
    if scheduled:
        status['publishAt'] = utc(it['publish_at'])
    return snippet, status


def small_thumbnail(path):
    """YouTube takes thumbnails up to 2 MB: re-encode a larger PNG as JPEG with ffmpeg."""
    if os.path.getsize(path) <= THUMB_MAX:
        return path
    out = os.path.join(tempfile.mkdtemp(), 'thumbnail.jpg')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-q:v', '3', out], check=True)
    return out


def run(rel, yt, scheduled, log=print):
    """Upload what is missing. Returns (results, stopped_for_quota)."""
    ch = yt.channel()
    log(f'Channel: {ch["snippet"]["title"]}')
    have = yt.uploaded_titles(ch['contentDetails']['relatedPlaylists']['uploads'])
    results = []

    def one(kind, it, episode_url=''):
        if it['title'] in have:
            vid = have[it['title']]
            log(f'{kind}: already uploaded ({vid}), skipped')
            results.append({'kind': kind, 'id': vid, 'skipped': True, **it})
            return vid
        snippet, status = body(it, scheduled, episode_url)
        log(f'{kind}: uploading {it["file"]}')
        vid = yt.upload(os.path.join(ROOT, it['file']), snippet, status, progress=log)
        have[it['title']] = vid
        results.append({'kind': kind, 'id': vid, 'skipped': False, **it})
        return vid

    try:
        vid = one('episode', rel['video'])
        if not results[-1]['skipped']:
            if rel['video'].get('thumbnail'):
                yt.set_thumbnail(vid, small_thumbnail(os.path.join(ROOT, rel['video']['thumbnail'])))
                log('episode: thumbnail set')
            if rel.get('playlist_id'):
                yt.add_to_playlist(rel['playlist_id'], vid)
                log('episode: added to playlist')
        url = f'https://youtu.be/{vid}'
        for i, s in enumerate(rel.get('shorts', [])):
            one(f'short {i + 1}', s, url)
    except ApiError as e:
        if e.quota:
            log(f'Stopped: YouTube daily quota reached ({e.reason}). Run again after midnight Pacific time; finished uploads are skipped.')
            return results, True
        raise
    return results, False


def summary(rel, results, scheduled):
    lines = ['', '== Summary ==']
    for r in results:
        when = r['publish_at']
        state = 'scheduled for ' + when if scheduled else 'PRIVATE: schedule in YouTube Studio for ' + when
        lines.append(f'{r["kind"]}: https://youtu.be/{r["id"]}  {state}' + ('  (was already there)' if r['skipped'] else ''))
    lines += ['', 'Still by hand in YouTube Studio / the app (the API cannot do these):',
              '- Shorts: set "Related video" to the full episode',
              '- post and pin each pinned comment once the video is public:']
    lines += [f'    {s["title"]}: {s.get("pinned_comment") or "-"}' for s in rel.get('shorts', [])]
    lines += ['- end screen on the episode (optional)']
    return '\n'.join(lines)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('episode_dir')
    ap.add_argument('--dry-run', action='store_true', help='check the release and show the plan; no network')
    a = ap.parse_args(argv)
    path = os.path.join(a.episode_dir, 'RELEASE.json')
    rel = json.load(open(path, encoding='utf-8'))
    scheduled = os.environ.get('YT_AUDITED') == '1'
    now = dt.datetime.now(dt.timezone.utc)
    errs = problems(rel, now, check_files=True)
    if not rel.get('approved'):
        errs.insert(0, f'{path}: "approved" is not true. Only the owner approves a release.')
    need = quota_needed(rel)
    print(f'Episode {rel["episode"]}: "{rel["video"]["title"]}" at {rel["video"]["publish_at"]}')
    for s in rel.get('shorts', []):
        print(f'  Short: "{s["title"]}" at {s["publish_at"]}')
    print(f'Quota: about {need} of {DAILY} units' + ('' if need <= DAILY else ' (more than one day: run again tomorrow to finish)'))
    print('Mode: ' + ('scheduled (audited API project)' if scheduled else 'private uploads; schedule in Studio (YT_AUDITED not set)'))
    if errs:
        print('\nProblems:\n- ' + '\n- '.join(errs))
        if not a.dry_run:
            sys.exit(2)
    if a.dry_run:
        print('\nDry run: nothing uploaded.' + (' Fix the problems above first.' if errs else ' Ready.'))
        return 1 if errs else 0
    results, stopped = run(rel, YouTube(), scheduled)
    print(summary(rel, results, scheduled))
    sys.exit(3 if stopped else 0)


if __name__ == '__main__':
    sys.exit(main())
