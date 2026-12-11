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
- Phase 24 reusable episode generation is in progress on `codex/phase-24-episode-contract`. Added `voices/episode_contract.py` to validate draft dialogue package status, unique positive IDs, required Japanese/English/action/speaker fields, finite valid scene windows, and speaker mappings; `voices/build_episode.py` now validates before synthesis and writes derived episode duration into the timing manifest. Added `voices/tests/test_episode_contract.py` for valid packages, duplicate IDs, invalid windows, missing learning text, review-status protection and speaker-map errors. These changes are committed in ce0ada4, b972d34 and 852fbb1. Validation attempt 48728606589 failed in the new test `test_rejects_unreviewed_status_change_and_missing_speaker`: the fixture still contained the Haru speaker mapping, so the expected missing-speaker exception was not triggered. Typecheck, caption regression, and the other six Python tests passed; render jobs were skipped because preview failed. Fixed the fixture to write an empty speaker map in commit 76504a200b6f87aa59a21fbb00397d45b594abe3. Phase 24 remains NOT complete pending a fresh successful CI run, full-render/episode assembly evidence, and validation of reusable generation. Next: verify the rerun before Phase 25. Phase 25 automated QC and Phase 26 Claude handoff remain pending.
- Claude: overhaul representative 30-second sequence using docs/LEARNING-VISUAL-DIRECTION.md, then obtain owner approval before scaling.
- Fluent Japanese script/audio review, voice rights and attribution, reading-time review and final publication approval remain pending.
- Existing test video remains unchanged. Original prototype migration not verified. Repository is public; do not commit private recordings or secrets.

## Decisions
- Owner requested prominent Japanese and English text, reading holds, keyword emphasis, purposeful movement and camera direction, contextual light-blue object highlights.
- Initial 3-second short bilingual cue baseline is a proposed QA starting point, not a fixed owner-approved threshold.

- Owner clarified that learning editions have no fixed 17-minute runtime. Use flexible segment selection and timing; no artificial padding.

- Phase 24 follow-up: reusable episode contract and generator integration are present on this branch. `python3 -m unittest discover -s voices/tests -v` is included in CI; run 48764021647 passed preview/typecheck/caption regression, mixer tests, VOICEVOX draft generation and preview render, but its full-render `chunks` and `stitch` jobs were skipped because the commit lacked `[full-render]`. Added contract usage and limitations to `voices/README.md` in commit 18592283bc1ffe71949377b8a71a90421d2ab021; full-render workflow run 48782743213 is queued. Phase 24 remains incomplete until that run's required chunks/stitch succeed and reusable generation output is verified.


- Phase 24 reusable episode generation: VERIFIED on 2026-12-11. Cloud render run 48782743213 (commit 18592283bc1ffe71949377b8a71a90421d2ab021) completed successfully. Preview job passed npm typecheck, caption regression, full Python unittest discovery (including episode contract tests), local VOICEVOX draft generation via voices/build_episode.py, 15-second voiced preview render and ffprobe audio validation. All five full-render matrix chunks (0–4) passed; stitch passed timeline mixing, 300-second audio/video duration checks, 1920x1080 at 30 fps checks, decode validation and standalone full MP4 release upload. This closes the previously skipped full-render gate. Technical validation only; fluent Japanese review, voice licensing, learner review and owner creative/publication approval remain pending.
- Phase 25 automated QC is now the next implementation phase. Do not alter the existing test animation's creative styling; Claude retains creative direction.


## Phase 25 — Automated QC (implementation in progress)
- Added `voices/episode_qc.py` to compare generated timing manifests against source dialogue, verify draft-only status, exact Japanese/English/speaker correspondence, safe audio filenames, complete line coverage, valid scene bounds, readable PCM16 mono 24 kHz WAVs, and manifest duration agreement. Emits a machine-readable JSON report and exits nonzero on errors.
- Added `voices/tests/test_episode_qc.py` covering passing packages, transcript mismatch, missing audio, wrong sample format and false approval status.
- Wired QC as a required step immediately after local VOICEVOX episode generation in `.github/workflows/cloud-render.yml`; full-render validation will be triggered after tests pass. Automated QC is limited to structural/audio integrity; it cannot approve Japanese, pronunciation, reading time, visual quality, licensing or creative decisions.
- Implementation commits: 61254c4 (QC), fae0991 (tests), ed5772a (required CI gate). Phase 25 is NOT complete pending unit tests and a successful preview + all five full-render chunks + stitch run.


## Phase 25 validation update — 2026-12-11
- The first full-render attempt against the QC integration (run 48825406385, commit 797516cf4b39328e5b4db845f0eb353ee26482a6) failed before render validation. Inspection of the workflow source found the preview-props Python heredoc incorrectly indented under the artifact action's `with:` block, so the props file was not created as a run step.
- Corrected the workflow by moving props generation into its own shell step before QC-report artifact upload. Fix committed as 5bfb59c653fa53b1e0f2287b6867ff7e490d4b06 with `[full-render]` in the commit message, so the required matrix render should be triggered automatically.
- Phase 25 remains NOT VERIFIED until the new run's preview, QC report artifact, all five chunks and stitch succeed. Do not advance to Phase 26 before that evidence exists.


## Phase 25 validation — VERIFIED 2026-12-11
- Cloud render run 48836691442 completed with conclusion success on commit 5bfb59c653fa53b1e0f2287b6867ff7e490d4b06: https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48836691442
- Preview passed npm typecheck, caption regression, full Python unittest discovery (including mixer, episode-contract and episode-QC tests), local VOICEVOX draft generation, required episode QC, preview-props preparation, QC report preservation, 15-second voiced preview rendering and ffprobe audio-stream validation. All five matrix chunks (0–4) passed; stitch passed dialogue timeline mixing, 300-second duration checks, 1920x1080/30fps checks, full decode and voiced MP4 artifact upload.
- Inspected the actual `episode-qc-report` artifact (artifact 16550069305; SHA-256 a59d56dbb7e0e4c29856ed7e46d9e3a724a45adf245f40eaf21950105e0fe905). Report: status=pass, source_lines=33, generated_lines=33, audio_files_checked=33, errors=[]. Scope is structural/audio integrity only; human Japanese and creative review remain required.
- This successful full-render run supersedes the earlier pending Phase 25 notes above. It closes technical Phase 25 acceptance; it does not constitute fluent Japanese, pronunciation, learner, visual, licensing or owner creative/publication approval.


## Phase 26 — Claude handoff prepared — 2026-12-11
- Added `docs/CLAUDE-HANDOFF.md` in commit 5930350cfde09c14c08b6e38cf29ac98c386f0f7. It packages the verified Phase 22–25 technical evidence, mandatory source documents, creative deliverables for a representative 30-second sequence, shot-by-shot documentation requirements, and explicit Japanese-review, voice-rights, owner-approval and publication gates.
- The handoff explicitly reserves creative decisions to Claude, prohibits modifying the existing test animation merely to retrofit the requirements, and preserves the restrictions against Hold Up changes, paid services, public publishing and self-approval.
- Phase 26 handoff artifact is prepared. Claude's creative implementation, fluent Japanese review, licensing verification and owner approval have NOT occurred and are not represented as complete. No full-episode scaling or publication is authorized.
