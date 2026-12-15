"""Offline tests for the YouTube publisher: parsing, checks, and a full run against a fake API server.

  python3 -m unittest discover -s tools/youtube -v
"""
import datetime as dt, json, os, sys, tempfile, threading, unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)


class Fake(BaseHTTPRequestHandler):
    """Just enough of oauth2 + YouTube Data API v3 for publish.run()."""
    state = {}

    def log_message(self, *a):
        pass

    def _json(self, code, obj, headers=None):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b)))
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(b)

    def _body(self):
        return self.rfile.read(int(self.headers.get('Content-Length') or 0))

    def do_POST(self):
        st, body = Fake.state, self._body()
        if self.path.startswith('/token'):
            return self._json(200, {'access_token': 'at', 'expires_in': 3600})
        assert self.headers['Authorization'] == 'Bearer at'
        if self.path.startswith('/upload/videos'):
            if st['quota_after'] is not None and len(st['videos']) >= st['quota_after']:
                return self._json(403, {'error': {'errors': [{'reason': 'quotaExceeded'}], 'message': 'quota'}})
            meta = json.loads(body)
            sid = f'/session/{len(st["sessions"])}'
            st['sessions'][sid] = {'meta': meta, 'size': int(self.headers['X-Upload-Content-Length']), 'got': b''}
            return self._json(200, {}, {'Location': f'http://127.0.0.1:{st["port"]}{sid}'})
        if self.path.startswith('/upload/thumbnails/set'):
            st['thumbs'].append(self.path.split('videoId=')[1].split('&')[0])
            return self._json(200, {})
        if self.path.startswith('/api/playlistItems'):
            st['playlist'].append(json.loads(body)['snippet']['resourceId']['videoId'])
            return self._json(200, {})
        self._json(404, {})

    def do_PUT(self):
        st, body = Fake.state, self._body()
        s = st['sessions'][self.path]
        s['got'] += body
        if len(s['got']) < s['size']:
            self.send_response(308)
            self.send_header('Range', f'bytes=0-{len(s["got"]) - 1}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        vid = f'vid{len(st["videos"])}'
        st['videos'].append({'id': vid, **s['meta'], 'bytes': len(s['got'])})
        self._json(201, {'id': vid})

    def do_GET(self):
        st = Fake.state
        if self.path.startswith('/api/channels'):
            return self._json(200, {'items': [{'snippet': {'title': 'Test channel'}, 'contentDetails': {'relatedPlaylists': {'uploads': 'UU1'}}}]})
        if self.path.startswith('/api/playlistItems'):
            items = [{'snippet': {'title': v['snippet']['title'], 'resourceId': {'videoId': v['id']}}} for v in st['videos']]
            return self._json(200, {'items': items})
        self._json(404, {})


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv = ThreadingHTTPServer(('127.0.0.1', 0), Fake)
        port = cls.srv.server_address[1]
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{port}'
        os.environ.update(YT_OAUTH_URL=base + '/token', YT_API_URL=base + '/api', YT_UPLOAD_URL=base + '/upload',
                          YT_CLIENT_ID='c', YT_CLIENT_SECRET='s', YT_REFRESH_TOKEN='r', NO_PROXY='127.0.0.1', no_proxy='127.0.0.1')
        for k in ('HTTP_PROXY', 'http_proxy'):
            os.environ.pop(k, None)
        import importlib, youtube_api
        importlib.reload(youtube_api)
        youtube_api.CHUNK = 1000  # force several chunks and 308 responses
        import publish
        importlib.reload(publish)
        cls.publish, cls.api = publish, youtube_api
        Fake.state['port'] = port

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def setUp(self):
        Fake.state.update(videos=[], sessions={}, thumbs=[], playlist=[], quota_after=None)
        self.tmp = tempfile.mkdtemp(dir=os.path.join(ROOT, 'out') if os.path.isdir(os.path.join(ROOT, 'out')) else None)
        rel = os.path.relpath(self.tmp, ROOT)

        def f(name, size):
            with open(os.path.join(self.tmp, name), 'wb') as h:
                h.write(os.urandom(size))
            return os.path.join(rel, name)
        day = dt.datetime.now(dt.timezone(dt.timedelta(hours=-5))).replace(microsecond=0) + dt.timedelta(days=2)
        self.rel = {'episode': 9, 'approved': True, 'playlist_id': 'PL1', 'video': {
            'file': f('ep.mp4', 3500), 'thumbnail': f('t.png', 100), 'title': 'Ep | Test', 'description': 'd',
            'tags': ['a', 'b'], 'publish_at': day.isoformat()}, 'shorts': [
            {'file': f(f's{i}.mp4', 1200), 'title': f'Ep | Test Pt.{i}', 'description': 'hook\nFull episode: {EPISODE_URL}',
             'tags': ['a'], 'publish_at': (day + dt.timedelta(days=i)).isoformat(), 'pinned_comment': f'pin {i}'} for i in (1, 2)]}

    def tearDown(self):
        import shutil
        shutil.rmtree(self.tmp, ignore_errors=True)


class TestRun(Base):
    def test_full_scheduled_run(self):
        logs = []
        res, stopped = self.publish.run(self.rel, self.api.YouTube(), scheduled=True, log=logs.append)
        self.assertFalse(stopped)
        v = Fake.state['videos']
        self.assertEqual([x['snippet']['title'] for x in v], ['Ep | Test', 'Ep | Test Pt.1', 'Ep | Test Pt.2'])
        self.assertEqual(v[0]['bytes'], 3500)  # chunked upload reassembled
        self.assertEqual(v[0]['status']['privacyStatus'], 'private')
        self.assertTrue(v[0]['status']['publishAt'].endswith('Z'))
        self.assertFalse(v[0]['status']['selfDeclaredMadeForKids'])
        self.assertEqual(v[0]['snippet']['categoryId'], '27')
        self.assertIn('Full episode: https://youtu.be/vid0', v[1]['snippet']['description'])
        self.assertEqual(Fake.state['thumbs'], ['vid0'])
        self.assertEqual(Fake.state['playlist'], ['vid0'])
        self.assertIn('pin 2', self.publish.summary(self.rel, res, True))

    def test_unaudited_uploads_private_without_schedule(self):
        self.publish.run(self.rel, self.api.YouTube(), scheduled=False, log=lambda *_: None)
        self.assertTrue(all('publishAt' not in x['status'] for x in Fake.state['videos']))

    def test_quota_stop_then_resume_skips_done(self):
        Fake.state['quota_after'] = 2
        res, stopped = self.publish.run(self.rel, self.api.YouTube(), scheduled=True, log=lambda *_: None)
        self.assertTrue(stopped)
        self.assertEqual(len(Fake.state['videos']), 2)
        Fake.state['quota_after'] = None
        res, stopped = self.publish.run(self.rel, self.api.YouTube(), scheduled=True, log=lambda *_: None)
        self.assertFalse(stopped)
        self.assertEqual(len(Fake.state['videos']), 3)  # nothing uploaded twice
        self.assertEqual([r['skipped'] for r in res], [True, True, False])
        self.assertEqual(Fake.state['thumbs'], ['vid0'])  # thumbnail not set again
        self.assertIn('youtu.be/vid0', Fake.state['videos'][2]['snippet']['description'])


class TestChecks(Base):
    def test_good_release_passes(self):
        self.assertEqual(self.publish.problems(self.rel, dt.datetime.now(dt.timezone.utc)), [])

    def test_bad_release(self):
        r = self.rel
        r['shorts'][0]['publish_at'] = r['video']['publish_at']
        r['shorts'][1]['title'] = r['video']['title']
        r['video']['publish_at'] = '2020-01-01T12:00:00'
        p = '\n'.join(self.publish.problems(r, dt.datetime.now(dt.timezone.utc)))
        self.assertIn('needs a timezone offset', p)
        self.assertIn('titles must all differ', p)

    def test_duration_must_match_approved_render(self):
        self.rel['video']['duration_s'] = 195.0  # the fake file is not a video, so ffprobe gives no duration
        self.assertTrue(any('approved render lasted 195.0' in p for p in self.publish.problems(self.rel, dt.datetime.now(dt.timezone.utc))))

    def test_short_before_episode(self):
        self.rel['shorts'][0]['publish_at'] = self.rel['video']['publish_at']
        self.assertIn('short 1: goes public before the episode it links to', self.publish.problems(self.rel, dt.datetime.now(dt.timezone.utc)))

    def test_unapproved_refused(self):
        self.rel['approved'] = False
        d = os.path.join(self.tmp, 'ep')
        os.makedirs(d)
        json.dump(self.rel, open(os.path.join(d, 'RELEASE.json'), 'w'))
        with self.assertRaises(SystemExit) as cm:
            self.publish.main([d])
        self.assertEqual(cm.exception.code, 2)
        self.assertEqual(Fake.state['videos'], [])

    def test_quota_estimate_fits_one_day(self):
        self.rel['shorts'] = self.rel['shorts'] * 2 + self.rel['shorts'][:1]  # 5 Shorts
        self.assertLessEqual(self.publish.quota_needed(self.rel), self.publish.DAILY)


class TestMakeRelease(unittest.TestCase):
    def test_all_episodes_parse(self):
        import make_release as m
        for ep in sorted(os.listdir(os.path.join(ROOT, 'episodes'))):
            md = os.path.join(ROOT, 'episodes', ep, 'PUBLISH.md')
            if not os.path.exists(md):
                continue
            p = m.parse_publish(open(md, encoding='utf-8').read())
            # owner's formats: "Japanese Listening Practice ... | story" (Episodes 1-5), "story | Easy Japanese Listening Practice" (6 on)
            new = p['title'].endswith('| Easy Japanese Listening Practice')
            self.assertTrue(p['title'].startswith('Japanese Listening Practice') or new, ep)
            if new:
                for s in p['shorts']:
                    self.assertTrue(s['title'].endswith(f"Pt.{s['n']} | Easy Japanese Listening Practice") and len(s['title']) <= 100, s['title'])
                    self.assertTrue(s['hook'].endswith('?'), s['hook'])
            self.assertEqual(len(p['shorts']), 5, ep)
            self.assertTrue(p['tags'] and p['description'], ep)

    def test_build_schedule_skips_episode_days(self):
        import make_release as m
        rel = m.build(os.path.join(ROOT, 'episodes', '004-umbrella'), '2026-12-17', '12:00', 'America/New_York')
        self.assertFalse(rel['approved'])
        self.assertEqual(rel['video']['publish_at'], '2026-12-17T12:00:00-05:00')
        days = [dt.date.fromisoformat(s['publish_at'][:10]) for s in rel['shorts']]
        self.assertTrue(all(d.weekday() not in (2, 3) for d in days))
        self.assertEqual(days[0], dt.date(2026, 12, 18))
        self.assertIn('{EPISODE_URL}', rel['shorts'][0]['description'])
        self.assertIn('duration_s', rel['video'])
        later = m.build(os.path.join(ROOT, 'episodes', '004-umbrella'), '2026-12-17', '12:00', 'America/Chicago', shorts_after='2026-12-24')
        self.assertEqual([s['publish_at'][:10] for s in later['shorts']], ['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29'])


if __name__ == '__main__':
    unittest.main()
