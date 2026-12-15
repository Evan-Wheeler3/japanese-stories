# Channel playbook

The shared formats, branding and release routine for the YouTube channel. Episode-specific copy lives in each episode's PUBLISH.md (Episode 1: episodes/001-missing-wallet/PUBLISH.md). Owner decisions are dated; change them only with the owner.

## Identity
- Channel name: **Momo's Easy Japanese**.
- Positioning: Japanese listening practice for beginners (JLPT N5) through short animated stories with slow, clear speech, kana-first subtitles with furigana, and English.
- Cast: Haru, Yui and Momo the cat.

## Channel description (2026-12-09)
```
Learn Japanese through short, easy stories! Japanese listening practice for beginners, with cute animated characters and slow, clear speech.

Follow Haru, Yui and their cat Momo through everyday moments, like losing a wallet or going to the store, and pick up real Japanese the natural way: by listening to stories you can actually follow.

In every episode:
✅ Simple everyday Japanese at a beginner pace (JLPT N5)
✅ Japanese subtitles in hiragana, with furigana over any kanji, plus English translations
✅ Key words and phrases highlighted as you hear them
✅ A review and quick quiz at the end, so you can say each word yourself

Perfect for complete beginners, self-learners and anyone who wants comprehensible input in Japanese.

Subscribe and learn a little Japanese with every story! 🐱
やさしいにほんごで、たのしくべんきょうしましょう！

Voices: VOICEVOX (玄野武宏, 四国めたん). Music and sound effects: original.
```
The Japanese line was flagged for fluent review.

## Branding
- Profile picture: option B "peek" (owner choice 2026-12-09): Momo's head as a die-cut sticker on a yellow circle over blue dots. No text.
- Banner: the room, Haru and Yui waving, Momo on her blanket, a cream card with the channel name and "Learn Japanese with stories". Everything important inside YouTube's central 1546×423 safe area.
- Colours: blue #3F7BEA / #5B8DEF, yellow #FFD84D / #FFD23F, ink #2B2440, cream #FFF8EC, teal #2EB5A5, light-blue highlight #8ED8FF. Fonts: Noto Sans CJK JP (Japanese and headings), Noto Sans.
- Generator: engine/scripts/channel-art.ts (thumbnail, three profile options, banner).

## Packaging rules
- **Title formula:** `Japanese Listening Practice for Beginners | <Story hook>`. Search words first, story last; keep it to about 60 characters so it isn't cut on phones. Revisit the order once suggested/home traffic grows (owner discussion 2026-12-09).
- **Thumbnail formula (owner feedback 2026-12-09):** one character with a big emotion, nobody's head cut off; a big English hook in yellow with a dark outline; at most one small Japanese word; little other text; the story's object visible. Same layout every episode so the series is recognisable. Owner feedback 2026-12-09 (Episode 2): the big text says what the whole video is about ("GOING SHOPPING!"), not a phrase from the script; the title carries the phrase.
- **Description template:** a 2-sentence story hook with the target words in English → how the video teaches (subtitles, pace, recap) → word list (kana, romaji, English) → 3–4 key phrases → chapters (first at 0:00) → audience line + 3 hashtags → the voice credit block (required).
- **Tags:** start from Episode 1's list and swap in the episode's words and story.
- **Thumbnail format v2 (2026-12-13, made after about 2% CTR at best; the owner approved Episode 5's v2 variants a/b/c on 2026-12-13 with "I approve everything"):** engine/scripts/thumbnail-v2.ts, output out/thumbs-v2/ (not in Git).
  - Big expressive characters cut out on a bold colour with manga burst lines; faces large enough to read at feed size.
  - A red "BEGINNER JAPANESE" badge top-left. This niche signals language and level up front. Nothing goes bottom-right (YouTube's duration stamp).
  - Two leads, to be tested against each other with YouTube Studio's thumbnail Test & compare (up to three per video):
    - Japanese-led: a script line as the big text, English under it.
    - English-led: the 2026-12-09 rule in the new look, with big English text about the whole video and one Japanese word.
  - Japanese on a thumbnail is always a line or word from the reviewed script, never new text.
- **Every new Japanese string** (description, comments, thumbnail) gets fluent review before posting.

## Shorts format
- 1080×1920, 15–60 s, cut from the approved episode only (no new Japanese, no new audio). Each holds whole caption lines.
- Layout: blue header with "JAPANESE LISTENING PRACTICE · BEGINNER" and a one-line English hook (≤ 30 characters); the scene cropped to follow the characters (the speaker counts double); the episode's bilingual captions under the scene; a 2.2 s closing card "Full story on the channel / <story> / Part n of 5" over a frozen poster frame.
- Upload copy (owner decision 2026-12-09): title `Japanese Listening Practice | <Story> Pt.<n>`, tags, a pinned comment with a quick question answered from that Short plus "🎬 Full episodes on our channel!", "Related video" set to the full episode, and no description.
- No slow intro: the hook text is on screen from the first frame. Five Shorts per episode, numbered Parts 1–5 in story order.
- Code: engine/src/shorts/ (clip list per episode: ep1Shorts.ts, ep2Shorts.ts; `Short` composition registered as `Ep1Short` and `Ep2Short`), tests in engine/tests/shorts.test.ts, rendered in CI.

## Loudness (finding 2026-12-09)
- YouTube turns loud videos down to about -14 LUFS but does not turn quiet ones up. The Episode 1 master measures about -29 LUFS, so it plays noticeably quieter than most videos.
- From now on every upload file goes through `engine/scripts/loudness.py` (one gain for the whole file plus a peak limiter, so the mix is unchanged). Target -16 LUFS (speech-focused content; well above the old level, a little under YouTube's reference so peaks stay clean). Shorts already do this in CI.
- Proposed for the Episode 2 master onward (owner to confirm): apply the same step to the final 1080p master.

## Release schedule (owner decision 2026-12-10)
Times are US Central (America/Chicago). Results of each video and the one-change-per-Short tests: docs/RESULTS-LOG.md.
- **Wednesday and Thursday at noon:** a full episode each day (two episodes a week).
- **Friday–Tuesday:** one Short a day at noon (owner decision 2026-12-10, via the Claude Duet chat). Two episodes a week make ten Shorts but leave five slots, so Shorts are staggered: each episode's five Shorts run as one block of Friday–Tuesday, queued in release order, and a block can fall a week or more after its episode.

Dated Short slots (noon Central). Nothing is scheduled on YouTube until the owner approves each week's batch:

| Slot | Short |
|---|---|
| Fri 2026-12-18 | Episode 2 Pt.1 |
| Sat 2026-12-19 | Episode 2 Pt.2 |
| Sun 2026-12-20 | Episode 2 Pt.3 |
| Mon 2026-12-21 | Episode 2 Pt.4 |
| Tue 2026-12-22 | Episode 2 Pt.5 |
| Fri 2026-12-25 | Episode 4 Pt.1 (Shorts test 1: cold open) |
| Sat 2026-12-26 | Episode 4 Pt.2 |
| Sun 2026-12-27 | Episode 4 Pt.3 |
| Mon 2026-12-28 | Episode 4 Pt.4 |
| Tue 2026-12-29 | Episode 4 Pt.5 |
| Fri 2027-01-01 | Episode 5 Pt.1 (repeat of Shorts test 1: cold open) |
| Sat 2027-01-02 | Episode 5 Pt.2 |
| Sun 2027-01-03 | Episode 5 Pt.3 |
| Mon 2027-01-04 | Episode 5 Pt.4 |
| Tue 2027-01-05 | Episode 5 Pt.5 |
| Fri 2027-01-08 | Episode 6 Pt.1 (new flash opening, RESULTS-LOG test 2) |
| Sat 2027-01-09 | Episode 6 Pt.2 |
| Sun 2027-01-10 | Episode 6 Pt.3 |
| Mon 2027-01-11 | Episode 6 Pt.4 |
| Tue 2027-01-12 | Episode 6 Pt.5 |
| Fri 2027-01-15 | Episode 7 Pt.1 (new flash opening, RESULTS-LOG test 2) |
| Sat 2027-01-16 | Episode 7 Pt.2 |
| Sun 2027-01-17 | Episode 7 Pt.3 |
| Mon 2027-01-18 | Episode 7 Pt.4 |
| Tue 2027-01-19 | Episode 7 Pt.5 |
| Fri 2027-01-22 | Episode 8 Pt.1 (new flash opening, RESULTS-LOG test 2) |
| Sat 2027-01-23 | Episode 8 Pt.2 |
| Sun 2027-01-24 | Episode 8 Pt.3 |
| Mon 2027-01-25 | Episode 8 Pt.4 |
| Tue 2027-01-26 | Episode 8 Pt.5 |
| Fri 2027-01-29 | Episode 9 Pt.1 (new flash opening, RESULTS-LOG test 2) |
| Sat 2027-01-30 | Episode 9 Pt.2 |
| Sun 2027-01-31 | Episode 9 Pt.3 |
| Mon 2027-02-01 | Episode 9 Pt.4 |
| Tue 2027-02-02 | Episode 9 Pt.5 |

Episodes 2 and 4 themselves: Wed 2026-12-16 and Thu 2026-12-17, both at noon. Episode 5 (owner approved the video 2026-12-13; scheduling not yet asked for): Wed 2026-12-23 at noon, its Shorts from Fri 2027-01-01 (`episodes/005-doctor/RELEASE.json`). Any later episode's Shorts queue after Episode 4's block, from Fri 2027-01-01. Episode 4's release plan (`episodes/004-umbrella/RELEASE.json`) uses these dates. Draft it with `make_release.py --shorts-after <day before the block>`.
- Episodes 6–9 (owner's plan, 2026-12-15, built straight through; fluent review still required before each release): Episode 6 Thu 2026-12-24, Episode 7 Wed 2026-12-30, Episode 8 Thu 2026-12-31, Episode 9 Wed 2027-01-06, all at noon; their Shorts in the blocks above. Titles from Episode 6 on: "{story title} | Easy Japanese Listening Practice"; Shorts "{story title} Pt.N | Easy Japanese Listening Practice".
- First weeks: Episode 3 on Thursday 2026-12-10 at noon, Episode 2 (konbini) on Wednesday 2026-12-16. Episodes can go out of number order, so a description should only point back to episodes already public.
- Older proposal (2026-12-09, replaced): Wednesday episode, Shorts Thursday–Monday, Tuesday teaser.
- A second weekly long video only once an episode reliably finishes production and fluent review with time to spare. A low-cost option: a "Japanese-only challenge" re-edit of the same episode (no English, for listening practice).

## Release checklist (each episode)
1. All gates passed and recorded in PROJECT-STATUS.md (fluent review of script and audio, owner approval of the final render). Never publish without the owner.
2. Final 1080p master rendered with `final: true`; checked for size, audio, duration and no DRAFT label; CI run ID recorded.
3. Title (formula), description (template, chapters checked against the upload), tags, thumbnail (formula), voice credit block.
4. Add to the playlist "Japanese Listening for Beginners (Stories)"; end screen pointing at the next episode or the playlist; pinned comment with a simple question in Japanese.
5. Five Shorts rendered and approved; each linked to the full episode; schedule them in the days between the Wednesday and Thursday episodes.
6. Write the episode's PUBLISH.md (this file's Episode 1 version is the template).
6a. Uploading and scheduling can be automated from PUBLISH.md with `tools/youtube/` (docs/YOUTUBE-PUBLISHING.md): draft RELEASE.json, owner approves it, push.
7. A week later: note click-through rate, average view duration, the retention dips and traffic sources in PROJECT-STATUS.md, and what to change next time.
