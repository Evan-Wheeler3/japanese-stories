# Claude creative handoff — Japanese Stories

Status: ready for Claude; no creative work or approval is implied by this document.

## Objective
Create a representative 30-second learning sequence for the Japanese-learning series. Claude owns the creative implementation: staging, character performance, shot design, camera movement, transitions, visual emphasis and timing. Do not let the technical pipeline prescribe a bland or template-like look. The existing test animation is a reference/baseline only; do not modify it merely to retrofit the visual-direction rules.

## Required reading
Read these repository sources before changing episode or animation files:
- `AGENTS.md`
- `README.md`
- `PRODUCTION-PIPELINE.md`
- `docs/STANDARDS.md`
- `docs/LEARNING-VISUAL-DIRECTION.md`
- `episodes/001-missing-wallet/BRIEF.md`

The mandatory learning visual-direction document governs text, reading time, animation/camera and object emphasis. Preserve it in all derivative prompts and handoffs.

## Technical baseline (verified)
- Phase 22 full render: run [48204591778](https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48204591778), successful preview, five render chunks, stitch and full MP4 publication.
- Phase 23 audio mixing: run [48706075427](https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48706075427), successful mixer tests and full voiced render.
- Phase 24 reusable episode generation: run [48782743213](https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48782743213), successful episode-contract tests, local VOICEVOX draft generation, five render chunks and stitch.
- Phase 25 automated QC: run [48836691442](https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48836691442), successful required preview/QC and full-render workflow. The archived QC report recorded 33 source lines, 33 generated lines, 33 audio files checked and zero structural/audio errors.
- QC is not a language or creative evaluator. A passing report cannot approve Japanese fluency, pronunciation, translation nuance, reading time, visual quality, licensing or publication.

## Claude deliverables
1. Propose and build only a 30-second representative sequence, using original or commercially cleared assets.
2. For every shot, document the learning target, Japanese and English text, verified reading aids, caption hold, character action, camera movement and object highlight (or why none is useful).
3. Keep Japanese prominent and phone-readable; keep English contextual and readable. Emphasize target vocabulary consistently and hold bilingual cues long enough for beginner reading. The suggested 3-second short-cue baseline is tunable, not a hard universal rule.
4. Use purposeful character actions and camera movement throughout, including dialogue gaps. Keep captions stable in screen space and motion subordinate to comprehension.
5. Use the suggested light-blue object outline/drop-shadow only when the spoken target clearly refers to that visible object; track it accurately and do not obscure the subject.
6. Run technical checks and provide a preview for review. Do not scale the treatment to a full episode until the owner approves the representative sequence.

## Human gates — never self-approve
- Fluent/native Japanese reviewer: script, readings, translation nuance, pronunciation and audio.
- Voice rights: verify the exact model/voice terms and commercial-use permissions; retain attribution where required.
- Owner: approve creative look, motion/pacing and representative sequence before scaling.
- Learning review and owner final publication approval remain separate gates. Never publish, schedule or upload publicly without explicit owner permission.

## Constraints
- Free/local tools only; no paid APIs or services.
- Do not modify the Hold Up repository.
- Do not publish to YouTube or any public channel.
- Do not bypass, infer or fabricate human approvals.
- Do not commit private recordings, credentials, secrets or generated binaries.
- Keep draft status explicit in files, artifacts and release notes.
