"""Minimal YouTube Data API v3 client (standard library only) for scheduling our own uploads.

Credentials come from the environment and are never printed:
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN  (OAuth client and the owner's refresh token)
Base URLs can be overridden for tests: YT_OAUTH_URL, YT_API_URL, YT_UPLOAD_URL.
"""
import json, os, time, urllib.error, urllib.parse, urllib.request

OAUTH_URL = os.environ.get('YT_OAUTH_URL', 'https://oauth2.googleapis.com/token')
API_URL = os.environ.get('YT_API_URL', 'https://www.googleapis.com/youtube/v3')
UPLOAD_URL = os.environ.get('YT_UPLOAD_URL', 'https://www.googleapis.com/upload/youtube/v3')
CHUNK = 8 * 1024 * 1024
# quota units per call (YouTube Data API defaults; daily budget 10,000 unless Google raises it)
COST = {'videos.insert': 1600, 'thumbnails.set': 50, 'playlistItems.insert': 50, 'list': 1}


class ApiError(Exception):
    def __init__(self, status, body):
        self.status, self.body = status, body
        try:
            errs = json.loads(body).get('error', {})
            self.reason = (errs.get('errors') or [{}])[0].get('reason') or errs.get('status') or ''
            msg = errs.get('message', '')
        except (ValueError, AttributeError):
            self.reason, msg = '', body[:300]
        super().__init__(f'HTTP {status} {self.reason}: {msg}')

    @property
    def quota(self):
        return self.reason in ('quotaExceeded', 'uploadLimitExceeded', 'dailyLimitExceeded', 'rateLimitExceeded')


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    # the resumable upload answers 308 "Resume Incomplete", which is not a redirect
    def redirect_request(self, *a, **k):
        return None


_OPENER = urllib.request.build_opener(_NoRedirect)


class YouTube:
    def __init__(self, client_id=None, client_secret=None, refresh_token=None):
        self.client_id = client_id or os.environ.get('YT_CLIENT_ID', '')
        self.client_secret = client_secret or os.environ.get('YT_CLIENT_SECRET', '')
        self.refresh_token = refresh_token or os.environ.get('YT_REFRESH_TOKEN', '')
        if not (self.client_id and self.client_secret and self.refresh_token):
            raise SystemExit('Missing YT_CLIENT_ID, YT_CLIENT_SECRET or YT_REFRESH_TOKEN (see docs/YOUTUBE-PUBLISHING.md)')
        self._token, self._expires, self.spent = '', 0.0, 0

    # ---------- plumbing ----------
    def token(self):
        if self._token and time.time() < self._expires - 60:
            return self._token
        body = urllib.parse.urlencode({'client_id': self.client_id, 'client_secret': self.client_secret,
                                       'refresh_token': self.refresh_token, 'grant_type': 'refresh_token'}).encode()
        try:
            with urllib.request.urlopen(urllib.request.Request(OAUTH_URL, data=body, method='POST'), timeout=60) as r:
                d = json.load(r)
        except urllib.error.HTTPError as e:
            txt = e.read().decode('utf-8', 'replace')
            hint = (' The refresh token was refused: if the Google app is still in "Testing", tokens expire after 7 days;'
                    ' set it to "In production" and make a new token (docs/YOUTUBE-PUBLISHING.md).') if 'invalid_grant' in txt else ''
            raise SystemExit(f'Could not get an access token (HTTP {e.code}).{hint}')
        self._token, self._expires = d['access_token'], time.time() + int(d.get('expires_in', 3600))
        return self._token

    def _call(self, method, url, data=None, headers=None, cost=0, retries=4):
        for attempt in range(retries + 1):
            req = urllib.request.Request(url, data=data, method=method, headers={'Authorization': f'Bearer {self.token()}', **(headers or {})})
            try:
                with _OPENER.open(req, timeout=300) as r:
                    self.spent += cost
                    raw = r.read()
                    return r.status, dict(r.headers), (json.loads(raw) if raw and r.headers.get('Content-Type', '').startswith('application/json') else raw)
            except urllib.error.HTTPError as e:
                if e.code == 308:
                    return 308, dict(e.headers), b''
                body = e.read().decode('utf-8', 'replace')
                if e.code in (500, 502, 503, 504) and attempt < retries:
                    time.sleep(2 ** attempt * 2)
                    continue
                raise ApiError(e.code, body) from None
            except urllib.error.URLError:
                if attempt < retries:
                    time.sleep(2 ** attempt * 2)
                    continue
                raise

    def get(self, path, **params):
        return self._call('GET', f'{API_URL}/{path}?{urllib.parse.urlencode(params)}', cost=COST['list'])[2]

    # ---------- what we use ----------
    def channel(self):
        items = self.get('channels', part='snippet,contentDetails', mine='true').get('items', [])
        if not items:
            raise SystemExit('The token has no YouTube channel (signed in with the wrong Google account?)')
        return items[0]

    def uploaded_titles(self, uploads_playlist, limit=500):
        """Title -> video id for the channel's uploads (private and scheduled included, for the owner)."""
        out, page = {}, None
        while len(out) < limit:
            params = {'part': 'snippet', 'playlistId': uploads_playlist, 'maxResults': '50'}
            if page:
                params['pageToken'] = page
            d = self.get('playlistItems', **params)
            for it in d.get('items', []):
                sn = it['snippet']
                out.setdefault(sn['title'], sn['resourceId']['videoId'])
            page = d.get('nextPageToken')
            if not page:
                break
        return out

    def upload(self, path, snippet, status, progress=print):
        """Resumable upload. Returns the new video id."""
        size = os.path.getsize(path)
        meta = json.dumps({'snippet': snippet, 'status': status}).encode()
        _, headers, _ = self._call('POST', f'{UPLOAD_URL}/videos?uploadType=resumable&part=snippet,status', data=meta, headers={
            'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)})
        session = headers.get('Location') or headers.get('location')
        if not session:
            raise ApiError(0, '{"error": {"message": "no upload session URL"}}')
        sent = 0
        with open(path, 'rb') as f:
            while True:
                f.seek(sent)
                chunk = f.read(CHUNK)
                end = sent + len(chunk) - 1
                st, h, body = self._call('PUT', session, data=chunk, headers={'Content-Length': str(len(chunk)), 'Content-Range': f'bytes {sent}-{end}/{size}'})
                if st in (200, 201):
                    self.spent += COST['videos.insert']
                    return body['id']
                sent = int((h.get('Range') or h.get('range') or f'bytes=0-{end}').split('-')[1]) + 1
                progress(f'  uploaded {sent * 100 // size}%')

    def set_thumbnail(self, video_id, path):
        ctype = 'image/png' if path.lower().endswith('.png') else 'image/jpeg'
        with open(path, 'rb') as f:
            data = f.read()
        self._call('POST', f'{UPLOAD_URL}/thumbnails/set?videoId={urllib.parse.quote(video_id)}&uploadType=media', data=data,
                   headers={'Content-Type': ctype, 'Content-Length': str(len(data))}, cost=COST['thumbnails.set'])

    def add_to_playlist(self, playlist_id, video_id):
        body = json.dumps({'snippet': {'playlistId': playlist_id, 'resourceId': {'kind': 'youtube#video', 'videoId': video_id}}}).encode()
        self._call('POST', f'{API_URL}/playlistItems?part=snippet', data=body, headers={'Content-Type': 'application/json'}, cost=COST['playlistItems.insert'])
