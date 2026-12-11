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

Ideas for the next tests (one at a time, pick by what test 1 shows):
- Caption on the first frame.
- Hook as a question rather than a statement.
- A tighter crop on faces in the first second.
- Starting on a spoken line instead of a pause.
- No series label in the header.

## Long videos
| Episode | Published | Title / thumbnail | CTR | Avg. view duration | Notes |
|---|---|---|---|---|---|
| 1 Where's My Wallet? | — | PUBLISH.md | | | |
| 3 What Time Is It? | 2026-12-10 noon | PUBLISH.md | | | |
| 2 How Much Is It? | 2026-12-16 noon (planned) | PUBLISH.md | | | |
| 4 Do You Have an Umbrella? | 2026-12-17 noon CT (planned) | PUBLISH.md, "RAINY DAY!" thumbnail | | | |
