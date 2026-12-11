# Project status

## Verified
- Landscape Remotion engine compiles on GitHub-hosted runners.
- 15-second silent and voiced previews rendered; VOICEVOX generated all 33 draft dialogue lines.
- Standalone MP4 release publication succeeded in run 48123574649: https://github.com/Evan-Wheeler3/japanese-stories/releases/tag/render-48123574649-1
- Phase 22: GitHub Actions run 48204591778 completed successfully: preview/typecheck/caption regression, all five one-minute render workers, stitch and standalone full MP4 publication. https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48204591778 . Technical workflow success only; independent playback and human approvals remain pending.
- Owner considers preview a good starting point but animation quality lackluster. No creative approval for production.

## In progress
- Phase 23 audio mixing implementation: added reusable `voices/mix_timeline.py`. Dialogue lines are summed at sample offsets instead of overwriting one another; the mixer validates PCM16 mono 24 kHz WAV inputs, rejects negative starts and timeline overruns, and applies deterministic global gain when overlap peaks exceed PCM16 headroom. Added unit tests for placement, overlap summation, format rejection and overruns. Cloud render runs these tests and calls the reusable mixer. GitHub Actions run 48556705270 completed successfully: preview/typecheck/caption regression, audio timeline mixer unit tests, VOICEVOX draft dialogue generation and preview render all passed. Full five-chunk/stitch integration was not exercised in run 48556705270 (those jobs were skipped because this was a normal push, not a full-render dispatch). A path defect was found during preflight: the stitch job downloads dialogue to the workspace-level `audio/` directory, but runs from `parts/`; the mixer had been pointed at `parts/audio/`. Corrected the invocation to use `../audio` and an explicit `../audio/timing.json` in commit 7bdbb1b90395b8cee8495c38c0c219f4d98be0e8. Phase 23 remains open until a full-render run verifies the five chunks, mixed WAV, final MP4 audio stream and media integrity. The corrected workflow is now on this branch. The first full integration attempt (run 48690467330) rendered all five chunks but failed in stitch: the job had no repository checkout, so `../voices/mix_timeline.py` was unavailable. Job logs confirm `python3: can't open file .../parts/../voices/mix_timeline.py`. Added `actions/checkout@v4` to the stitch job in commit 22a47857284e4eebb0c54b642364449b40f19b36; its `[full-render]` commit message triggers the full pipeline. Phase 23 remains open until the resulting run verifies all chunks, mixer output, final MP4 audio stream and media integrity.

## Next
- After Phase 23 checks pass: Phase 24 reusable episode generation, Phase 25 automated QC, Phase 26 Claude handoff. Require successful checks before advancing.
- Claude: overhaul representative 30-second sequence using docs/LEARNING-VISUAL-DIRECTION.md, then obtain owner approval before scaling.
- Fluent Japanese script/audio review, voice rights and attribution, reading-time review and final publication approval remain pending.
- Existing test video remains unchanged. Original prototype migration not verified. Repository is public; do not commit private recordings or secrets.

## Decisions
- Owner requested prominent Japanese and English text, reading holds, keyword emphasis, purposeful movement and camera direction, contextual light-blue object highlights.
- Initial 3-second short bilingual cue baseline is a proposed QA starting point, not a fixed owner-approved threshold.

- Owner clarified that learning editions have no fixed 17-minute runtime. Use flexible segment selection and timing; no artificial padding.
