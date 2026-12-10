# Project status

## Verified
- Landscape Remotion engine compiles on GitHub-hosted runners.
- 15-second silent and voiced previews rendered; VOICEVOX generated all 33 draft dialogue lines.
- Standalone MP4 release publication succeeded in run 48123574649: https://github.com/Evan-Wheeler3/japanese-stories/releases/tag/render-48123574649-1
- Phase 22: GitHub Actions run 48204591778 completed successfully: preview/typecheck/caption regression, all five one-minute render workers, stitch and standalone full MP4 publication. https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48204591778 . Technical workflow success only; independent playback and human approvals remain pending.
- Owner considers preview a good starting point but animation quality lackluster. No creative approval for production.

## In progress
- Phase 23 audio mixing implementation: added reusable `voices/mix_timeline.py`. Dialogue lines are summed at sample offsets instead of overwriting one another; the mixer validates PCM16 mono 24 kHz WAV inputs, rejects negative starts and timeline overruns, and applies deterministic global gain when overlap peaks exceed PCM16 headroom. Added unit tests for placement, overlap summation, format rejection and overruns. Cloud render runs these tests and calls the reusable mixer. GitHub Actions run 48556705270 completed successfully: preview/typecheck/caption regression, audio timeline mixer unit tests, VOICEVOX draft dialogue generation and preview render all passed. Full five-chunk/stitch integration was not exercised in this run (those jobs were skipped because this was a normal push, not a full-render dispatch). Phase 23 remains open pending a full-render integration check of the mixed WAV in the stitched MP4.

## Next
- After Phase 23 checks pass: Phase 24 reusable episode generation, Phase 25 automated QC, Phase 26 Claude handoff. Require successful checks before advancing.
- Claude: overhaul representative 30-second sequence using docs/LEARNING-VISUAL-DIRECTION.md, then obtain owner approval before scaling.
- Fluent Japanese script/audio review, voice rights and attribution, reading-time review and final publication approval remain pending.
- Existing test video remains unchanged. Original prototype migration not verified. Repository is public; do not commit private recordings or secrets.

## Decisions
- Owner requested prominent Japanese and English text, reading holds, keyword emphasis, purposeful movement and camera direction, contextual light-blue object highlights.
- Initial 3-second short bilingual cue baseline is a proposed QA starting point, not a fixed owner-approved threshold.

- Owner clarified that learning editions have no fixed 17-minute runtime. Use flexible segment selection and timing; no artificial padding.
