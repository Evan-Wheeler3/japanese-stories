# Results log: what each video tested and how it did

The owner's plan (2026-12-10):
- Every video and Short is a small experiment, and its numbers shape the next one.
- Retention numbers come from YouTube's own analytics where possible. vidIQ credits are limited (150 a month), so they are used sparingly.
- **Shorts rule:** each new Short tests **one** change against the ones before it, starting with the first one to two seconds. Change one thing at a time, or a result can't be traced to its cause.

Roles:
- This repo (Claude Code): research, scripts, videos, thumbnails and Shorts, and this log.
- Claude Duet: uploads and schedules through vidIQ, then brings the results back.
- Evan: approves each week's batch. Nothing goes public without his yes.

Cadence: long videos Wednesday and Thursday at noon US Central (America/Chicago), and one Short a day on the days between (docs/CHANNEL.md).

## Baseline
| Video | Metric | Value | Source / date |
|---|---|---|---|
| Episode 1 Short (wallet) | Viewed vs. swiped away | about 9% viewed | Owner via Claude Duet, 2026-12-10 |

A 9% "viewed" share means about nine in ten viewers swiped away in the first moment, so the opening second is the first thing to fix. How Shorts open up to and including Episode 4 Shorts 2–5:
- A calm wide shot of the room.
- An English hook in the header.
- The first caption arrives after about 1.5–2 s.
- Nothing moves or surprises in the first second.

## Tests
| # | Short | One change | Compare with | Result |
|---|---|---|---|---|
| 1 | Episode 4 Short 1 (Fri 2026-12-25) | **Cold open:** the first 1.1 s show the rain arriving (episode 15.4–16.5 s: rain on the window, rain sound, Haru's "!", ザーザー), then the clip starts as usual. Everything else is unchanged: hook, header, crop, captions and closing card. Code: `coldOpen` in engine/src/shorts/ep4Shorts.ts. | Episode 4 Shorts 2–5 (no cold open, same week) and Episode 2's Shorts (Dec 18–22) | Pending. Record viewed-vs-swiped and average % viewed once it has run 48 h. Christmas Day traffic may be unusual, so compare it with Pt.2–5 of the same week as well as with earlier Shorts. |

| 1b | Episode 5 Short 1 (Fri 2027-01-01, proposed slot; owner-approved 2026-12-13) | **The same change as test 1, repeated:** a 1.4 s cold open of Haru's bag wiggling (episode 105.6–107.0 s: ゴソゴソ, rustle sound, no line spoken), then the clip. Nothing else differs from Shorts 2–5. Code: `coldOpen` in engine/src/shorts/ep5Shorts.ts. | Episode 5 Shorts 2–5 | Pending. A second sample of one change, so test 1's result is not read from one video. If test 1 has clearly failed by then, swap Short 1 back to no cold open before scheduling. |

| 2 | All Episode 6–9 Shorts (Fri 2027-01-08 to Tue 2027-02-02) | **New opening, owner decision 2026-12-15 (not a one-change test; a new default):** about 1 s flash of the clip's own payoff or funniest line with its caption on screen, a quick white flash, then the clip starts right on its first spoken line (no silent lead-in); the header hook is always a question. Code: `flash` in engine/src/shorts/kit.ts (`flashShort`), rendered by Short.tsx; rules in engine/tests/shortsFlash.ts. | Episodes 2, 4 and 5 Shorts (old opening: a silent lead-in of about 0.5 s before the first line, statement hooks) | Pending. Several changes at once (flash, caption on the first frame, start on the voice, question hook), so a result says whether the package works, not which part. Compare viewed-vs-swiped and average % viewed per block. |

Ideas for the next tests (one at a time, pick by what test 1 shows):
- Caption on the first frame.
- Hook as a question rather than a statement.
- A tighter crop on faces in the first second.
- Starting on a spoken line instead of a pause.
- No series label in the header.

## Thumbnail tests (YouTube Studio "Test & compare")
Owner, 2026-12-13: the best long video so far reached about 2% CTR, and the thumbnails are not good enough. The v1 thumbnails are scene stills in a pale room with small faces and English words. At feed size they read as a generic cartoon, with nothing saying "Japanese" or "beginner". v2 is in docs/CHANNEL.md.

| Video | Variants in the test | What it compares | Result |
|---|---|---|---|
| Episode 2 (Wed 2026-12-16) | thumbs-v2 ep2-a (いくらですか？), ep2-c (GOING SHOPPING! + おにぎり), v1 (ep2-thumb) | Japanese-led vs English-led v2, and v2 vs v1 | Pending |
| Episode 4 (Thu 2026-12-17) | thumbs-v2 ep4-a (かさは ありますか？), ep4-d (WHERE'S MY UMBRELLA? + かさ), v1 (ep4-thumb) | the same, on a second video | Pending |

| Episode 5 (Wed 2026-12-23, proposed) | thumbs-v2 ep5-a (どこが いたいですか？), ep5-b (たべすぎ！ with cakes and Momo), ep5-c (AT THE DOCTOR! + びょういん) | Japanese question vs the joke vs English-led | Pending (all three owner-approved 2026-12-13) |

| Episodes 6–9 (Dec 24 – Jan 6, planned) | thumbs-v2 epN-a (Japanese title question), epN-b (the joke line), epN-c (English-led) | the same three-way split on four more videos | Pending (built 2026-12-15; not yet owner-approved) |

Spare variants: ep4-b (かさが ありません！), ep4-c (いっしょに！), ep2-b (これは なんですか？).

## Long videos
| Episode | Published | Title / thumbnail | CTR | Avg. view duration | Notes |
|---|---|---|---|---|---|
| 1 Where's My Wallet? | — | PUBLISH.md | | | |
| 3 What Time Is It? | 2026-12-10 noon | PUBLISH.md | | | |
| 2 How Much Is It? | 2026-12-16 noon (planned) | PUBLISH.md | | | |
| 4 Do You Have an Umbrella? | 2026-12-17 noon CT (planned) | PUBLISH.md, "RAINY DAY!" thumbnail | | | |
| 6 What Do You Want? | 2026-12-24 noon CT (planned; fluent review pending) | PUBLISH.md, v2 thumbnails a/b/c | | | |
| 5 Where Does It Hurt? | 2026-12-23 noon CT (proposed slot; video owner-approved 2026-12-13) | PUBLISH.md, v2 thumbnails a/b/c | | | |
