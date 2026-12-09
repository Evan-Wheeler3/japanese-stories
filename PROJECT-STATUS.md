# Project status

## Verified
- Landscape Remotion engine compiles on GitHub-hosted runners.
- 15-second silent and voiced previews rendered; VOICEVOX generated all 33 draft dialogue lines.
- Standalone MP4 release publication succeeded in run 48123574649: https://github.com/Evan-Wheeler3/japanese-stories/releases/tag/render-48123574649-1
- Phase 22: GitHub Actions run 48204591778 completed successfully: preview/typecheck/caption regression, all five one-minute render workers, stitch and standalone full MP4 publication. https://github.com/Evan-Wheeler3/japanese-stories/actions/runs/48204591778 . Technical workflow success only; independent playback and human approvals remain pending.
- 2026-12-09: Run 48340079491 (commit 74a65d1) passed: typecheck, caption, kanji and rig tests, voiced 15 s preview and release. Runs 48336987390 and 48339713060 were cancelled after apt hung 14+ minutes; apt installs now retry with timeouts.
- 2026-12-09: First Gate D preview of the cat-clue sequence (`CatClueSequence`, 33.5 s, 960x540, silent, estimated lip sync), rendered locally. Gate D was approved by the owner on 2026-12-09 for the preview at commit 8281b61, with all three plan changes accepted. A voiced re-check, fluent Japanese review and publication approval are still pending.
- 2026-12-09: CI run 48344557717 (commit 8281b61) passed every step. A voiced cat-clue preview using draft VOICEVOX voices (Haru 13, Yui 2) was rendered locally; it awaits the owner's quick re-check, and the voice licence terms still need confirming. CI run 48345784648 (commit b3b34fb) passed every step: it generated the voices, checked the voiced timing, rendered the voiced preview and uploaded it as the cat-clue-voiced-preview artifact.
- 2026-12-09: Following owner feedback, Haru's voice changed to speaker 11 (玄野武宏) and learner pacing was added (0.85 speed, 0.25 s gaps between word groups). The owner accepted the recommendations, including the v2 voiced preview as the Gate D voiced re-check. Still open: VOICEVOX licence terms, fluent Japanese review and publication approval. CI runs 48348373894 (commit 4bef369) and 48348937228 (commit 4688433) passed every step.
- 2026-12-09: Full-episode shot plan drafted (episodes/001-missing-wallet/SHOT-PLAN.md), timed from measured learner-paced draft speech (about 3:13). Plan approved by the owner the same day: no padding (only story and education segments), title さいふがない！, desk and chair continuity accepted, and an original doorbell and door sound with no music. Animation of the full episode has started.
- 2026-12-09: Full Episode 1 animated: the `Episode1` composition, 3:13, with all 33 lines voiced at learner pacing, an original synthesised doorbell and door sound, and no music. Tests pass, including the voiced timing checks. A 540p voiced preview was rendered locally and is awaiting the owner's Gate D review. CI run 48353102985 (commit 4904a09) passed every step: it generated the voices and SFX, checked the voiced timing, rendered the 193 s preview and uploaded it as the episode1-voiced-preview artifact. Fluent Japanese review, the VOICEVOX licence and publication approval are still open.
- 2026-12-09: Voice licence check (voices/LICENSING.md). The VOICEVOX software terms and 四国めたん's terms (SSS LLC) allow free commercial use, including monetised YouTube, with the credit `VOICEVOX:四国めたん` in the description or in the video. The owner approved adding the credit lines; they are placed in the video description, which the terms allow, so the episode gets no extra credit card. 玄野武宏's own terms (VirVox Project) could not be read from the build environment and are still unverified. A credits block for the description is drafted at episodes/001-missing-wallet/DESCRIPTION-CREDITS.md.
- 2026-12-09: Gate D for the full Episode 1 was approved by the owner, for the preview at commit 4904a09 (CI run 48353102985). This is creative approval of the animation. Still pending: fluent Japanese review of the script and audio, 玄野武宏's voice terms, a final full-resolution render, and publication approval.
- Owner considers preview a good starting point but animation quality lackluster. No creative approval for production.

## Next
- Codex: Phase 23 audio mixing next, then Phase 24 reusable episode generation, Phase 25 automated QC, Phase 26 Claude handoff. Require successful checks before advancing.
- Claude: overhaul representative 30-second sequence with the approved rig, using docs/LEARNING-VISUAL-DIRECTION.md and docs/KANJI-POLICY.md, then obtain owner approval (Gate D) before scaling.
- Fluent Japanese script/audio review, voice rights and attribution, reading-time review and final publication approval remain pending.
- Existing test video remains unchanged. Original prototype migration not verified. Repository is public; do not commit private recordings or secrets.

## Decisions
- 2026-12-09: Owner chose kana-first Japanese with a small allowlist of basic kanji, always with furigana (docs/KANJI-POLICY.md). Pilot kana draft: episodes/001-missing-wallet/dialogue.kana-draft.json, needs fluent review (Gate A).
- 2026-12-09: Owner wants better character design and animation, closer to Japarrot's simple style while staying original (docs/CHARACTER-STYLE.md). Order: character mockups → owner picks → turnarounds and Gate C → 30-second sequence.
- 2026-12-09: Owner chose C bodies + D heads, no outlines, Haru with small spiky crown. Rig and model sheets built (engine/src/rig). Gate C (look stills) approved by owner 2026-12-09 for commit 9703cac.
- Owner requested prominent Japanese and English text, reading holds, keyword emphasis, purposeful movement and camera direction, contextual light-blue object highlights.
- Initial 3-second short bilingual cue baseline is a proposed QA starting point, not a fixed owner-approved threshold.

- Owner clarified that learning editions have no fixed 17-minute runtime. Use flexible segment selection and timing; no artificial padding.
