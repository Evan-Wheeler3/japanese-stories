# Production pipeline

## Streamlined gates from Episode 3 (owner decision 2026-12-09)
Episodes 1 and 2 went well, so episodes that reuse the shared assets (docs/ASSETS.md) use three review points instead of six:
1. **Script and voices together.** Claude drafts the script and generates the voices in one go; the fluent reviewer checks the text and the audio in a single pass (review sheet plus one MP3), then the owner approves. Replaces Gates A and B.
2. **Full draft video.** Claude builds the whole episode (story and recap) at draft quality and sends it with a check sheet of stills; the owner gives one round of notes. No separate look stills (Gate C) when the sets and characters already exist, and no 30-second sequence (Gate D). A new set or character still gets a quick stills check before animation, folded into this review if the owner prefers.
3. **Release package.** Final video, thumbnail, title, description, tags and five Shorts approved together. The fluent reviewer checks all new on-screen Japanese (sound words, banner, cards, description romaji, pinned comments) in the same pass. Replaces Gates E/F and the separate thumbnail and Shorts approvals.
Unchanged: native/fluent review is still mandatory, owner approval is still required before anything is published, and Claude never self-approves. Technical checks (tests, CI, loudness, frame checks) still run at every step. If a review finds a big problem, go back to the full gate list below for that episode.

## Full gate list (Episodes 1-2, or any episode that needs it)

1. Define real-world learning objective and vocabulary budget.
2. Draft Japanese-first dialogue, contextual English translations, readings and scene actions.
3. Gate A: fluent-speaker script review and owner approval.
4. Audition licensed Japanese voices, synthesize line-by-line audio and measure timings. Gate B: fluent-speaker audio approval.
5. Create original reusable rigs and environments. Gate C: owner approves look stills.
6. Build timed storyboard and animatic; inspect every shot. Gate D: owner approves motion and pacing.
7. Choose a lesson format per episode: standalone story, Japanese-only viewing, bilingual replay, recall exercises and/or final replay. Segment selection and duration are flexible; prioritize learning, readability and engagement over a fixed runtime. Never pad to reach 17 minutes.
8. Validate subtitles, audio, assets, timing, educational clarity and final render. Gate E: learning review; Gate F: owner final approval. Never publish without explicit permission.
9. Record retention and performance by segment; change rules only on evidence.
5a. Reuse before you build: docs/ASSETS.md lists the shared characters, sets, props, effects, music, Shorts and thumbnail tools. Read docs/LESSONS.md for the workflow and owner feedback from earlier episodes.
10. Release: follow docs/CHANNEL.md (title, thumbnail and description formulas, release checklist, Shorts and schedule). Record each episode's published copy in its PUBLISH.md (template: episodes/001-missing-wallet/PUBLISH.md).
