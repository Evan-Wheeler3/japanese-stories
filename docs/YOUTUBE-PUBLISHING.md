# YouTube publishing

`tools/youtube/` uploads an approved episode and its five Shorts with titles, descriptions, tags, thumbnail, playlist and schedule. It uses the official YouTube Data API v3 with an OAuth token the owner grants once. It never uses the owner's password, and no token is stored in Git.

## The flow

1. **Draft the release.** Once an episode's PUBLISH.md is final, run:
   ```
   python3 tools/youtube/make_release.py episodes/004-umbrella --date 2026-12-17 --timezone America/New_York
   ```
   This writes `episodes/<dir>/RELEASE.json` with the following:
   - The title (the first line of the `## Title` block), the description and the tags.
   - Each Short's title, tags and pinned comment, and a description that links to the full episode.
   - The schedule: the episode at noon on the given day, and the Shorts at noon on the following days, skipping Wednesdays and Thursdays (the episode days, docs/CHANNEL.md).
   - The length of each local render.

   It starts with `"approved": false`. Edit any field by hand if needed.
2. **Owner approves.** Only the owner approves. Set `"approved": true` and quote the approval in `approved_note`, either yourself or the agent acting on your written approval. An agent never sets it on its own.
3. **Push.** The *YouTube publish* workflow (`.github/workflows/youtube-publish.yml`) runs when it sees an approved RELEASE.json changed in the push. It then does the following:
   - Takes the master and Shorts from the latest successful *Cloud render* run on the branch. Those artifacts last 30 days.
   - Renders the thumbnail.
   - Checks that each file is as long as the render the owner approved (within 0.25 s).
   - Uploads everything, scheduled.
   - Prints the links and the jobs left to do by hand.

   You can also run it by hand: Actions → YouTube publish → Run workflow, with the episode folder and optionally *dry run*.

`python3 tools/youtube/publish.py episodes/<dir> --dry-run` checks a release locally without any network access. It reports the files, lengths, schedule, title and tag limits, and the quota needed.

### What it sets

| Field | Value |
|---|---|
| Visibility | private, with `publishAt` (YouTube makes it public at that time) |
| Made for kids | no |
| Category | 27 Education |
| Language | defaultLanguage `en`, defaultAudioLanguage `ja` |
| Thumbnail | the episode only (PNGs over 2 MB are re-encoded to JPEG) |
| Playlist | `playlist_id` in RELEASE.json, if set |
| Shorts description | the hook, `Full episode: https://youtu.be/<id>`, `#shorts` |

### Safe to re-run
Before uploading, the publisher lists the channel's uploads. Any video whose title is already there is skipped, so running again never makes duplicates. If YouTube's daily quota runs out partway through, the job stops with exit code 3. Run it again after midnight Pacific time and it carries on from where it stopped. It refuses to run, and uploads nothing, in these cases:
- The release is not approved.
- A time is in the past or has no timezone.
- A Short would go public before its episode.
- Two titles are the same.
- A file is missing or not the approved length.

## Quota

New projects get 10,000 units a day.

| Call | Units | Per release |
|---|---|---|
| videos.insert | 1,600 | 6 (episode + 5 Shorts) = 9,600 |
| thumbnails.set | 50 | 1 |
| playlistItems.insert | 50 | 1 if a playlist is set |
| list calls | 1 | about 20 |
| **Total** | | **about 9,700** |

That fits one release a day. It leaves no room for caption uploads (`captions.insert` is 400 units), so **captions are not uploaded**. The subtitles are burned into the video anyway. A second release on the same day finishes on the next run. To raise the limit, apply through YouTube's quota extension form (the same form as the audit below).

## Still by hand (the API cannot do these)
- Shorts: set **Related video** to the full episode in the YouTube app or Studio.
- Post and **pin** each Short's comment (the summary lists them) once it is public.
- End screens, cards, and community posts.

## One-time setup (owner, about 20 minutes)

1. Go to <https://console.cloud.google.com/>, signed in as the Google account that owns the channel. Create a project, for example "japanese-stories-publisher".
2. Go to **APIs & Services → Library**. Enable **YouTube Data API v3**.
3. Go to **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding / Audience).
   - Choose External, and fill in the app name and your email.
   - Under Audience, add yourself as a test user.
   - Then press **Publish app** so the status is **In production**. While it says "Testing", refresh tokens expire after 7 days and the job starts failing with `invalid_grant`. You do not need Google's app verification for your own account. When signing in, click "Advanced → Go to … (unsafe)".
4. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID**.
   - Type: Web application.
   - Authorised redirect URI: `https://developers.google.com/oauthplayground`.
   - Keep the client ID and secret.
5. Open <https://developers.google.com/oauthplayground>.
   - Click the gear, tick **Use your own OAuth credentials**, and paste the ID and secret.
   - In "Input your own scopes" enter `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube`. Authorise, and pick the channel's account and the channel itself.
   - Click **Exchange authorization code for tokens** and copy the **refresh token**.
6. In the GitHub repo, go to **Settings → Secrets and variables → Actions → New repository secret**. Add three secrets: `YT_CLIENT_ID`, `YT_CLIENT_SECRET` and `YT_REFRESH_TOKEN`. Never paste them into chat, issues or files.
7. Optional: in **Settings → Environments → youtube**, add yourself as a required reviewer. Every publish then waits for your click in GitHub as a second approval.
8. Test it: Actions → YouTube publish → Run workflow, with an episode and **dry run** ticked.

### The audit: needed before videos can go public automatically
Google locks videos uploaded by API projects that have not been audited to **private**, and they cannot be made public. Until the audit passes, the job uploads everything as private, with all its metadata and the thumbnail, and leaves out `publishAt`. The summary lists the times. In Studio you then open each video, choose **Visibility → Schedule**, and pick the time: about a minute per video. Once the audit passes, add a repository **variable** (not a secret) `YT_AUDITED` = `1`, and from then on the job schedules everything itself.

To apply, use the "YouTube API Services – Audit and Quota Extension Form", linked from the YouTube API Services terms page. Use these answers:
- The project is an internal tool that uploads the owner's own videos to the owner's own channel.
- No other users.
- About 6 uploads a week.
- Data use: uploads and video metadata only.

Approval can take several weeks. Other uploads (manual uploads, or scheduling in Studio) are not affected meanwhile.

### Interim route without any Google setup
The owner uploads the six files as private drafts in Studio. The agent then fills in titles, descriptions, tags, thumbnail, visibility and schedule through the owner's vidIQ connection (`vidiq_update_video` and `vidiq_update_video_thumbnail`, which cost vidIQ credits per change).

## Files
- `tools/youtube/youtube_api.py`: a minimal API client (Python standard library only). It handles the token refresh, the chunked resumable upload, thumbnails and playlists.
- `tools/youtube/make_release.py`: builds RELEASE.json from PUBLISH.md.
- `tools/youtube/publish.py`: runs the checks, the dry run, the upload and the summary.
- `tools/youtube/test_publish.py`: offline tests, including a full run against a fake YouTube server: chunked upload, schedule, thumbnail, playlist, quota stop and resume without duplicates. Run them with `python3 -m unittest discover -s tools/youtube -v`. CI runs them too.
