# Project status

## Verified
- Landscape Remotion engine compiles on GitHub-hosted runners.
- 15-second silent and voiced previews rendered; VOICEVOX generated all 33 draft dialogue lines.
- Standalone MP4 release publication succeeded in run 48123574649: https://github.com/Evan-Wheeler3/japanese-stories/releases/tag/render-48123574649-1
- Phase 22: GitHub Actions run 48204591778 completed successfully: preview/typecheck/caption regression, all five one-minute render workers, stitch and standalone full MP4 publication. https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48204591778 . Technical workflow success only; independent playback and human approvals remain pending.
- Owner considers preview a good starting point but animation quality lackluster. No creative approval for production.

## Verified
- Phase 23 audio mixing: reusable `voices/mix_timeline.py` sums dialogue at sample offsets, validates PCM16 mono 24 kHz WAV inputs, rejects negative starts and timeline overruns, and applies deterministic global gain when overlap peaks exceed PCM16 headroom. Unit tests cover placement, overlap summation, format rejection and overruns.
- GitHub Actions run 48706075427 passed on commit 22a47857284e4eebb0c54b642364449b40f19b36: preview/typecheck/caption regression, mixer unit tests, VOICEVOX draft dialogue generation, preview render, all five full-render chunks, stitch, final voiced MP4 checks and artifact/release steps. https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48706075427
- Earlier integration defects and fixes: wrong audio-root path corrected in 7bdbb1b90395b8cee8495c38c0c219f4d98be0e8; missing stitch-job checkout corrected in 22a47857284e4eebb0c54b642364449b40f19b36.
- Phase 22: GitHub Actions run 48204591778 completed successfully: preview/typecheck/caption regression, all five one-minute render workers, stitch and standalone full MP4 publication. https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48204591778. Technical workflow success only; independent playback and human approvals remain pending.
- Owner considers preview a good starting point but animation quality lackluster. No creative approval for production.

## Next
- Phase 24 reusable episode generation is next. Existing `voices/build_episode.py` currently accepts an episode directory, but the pilot contract and Remotion integration need to be made reusable and tested before Phase 24 can pass. Then Phase 25 automated QC and Phase 26 Claude handoff. Require successful checks before advancing.
- Claude: overhaul representative 30-second sequence using docs/LEARNING-VISUAL-DIRECTION.md, then obtain owner approval before scaling.
- Fluent Japanese script/audio review, voice rights and attribution, reading-time review and final publication approval remain pending.
- Existing test video remains unchanged. Original prototype migration not verified. Repository is public; do not commit private recordings or secrets.

## Decisions
- Owner requested prominent Japanese and English text, reading holds, keyword emphasis, purposeful movement and camera direction, contextual light-blue object highlights.
- Initial 3-second short bilingual cue baseline is a proposed QA starting point, not a fixed owner-approved threshold.

- Owner clarified that learning editions have no fixed 17-minute runtime. Use flexible segment selection and timing; no artificial padding.
