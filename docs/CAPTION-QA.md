# Caption QA

engine/src/captionQA.ts defines independent display windows, optional romaji, and Japanese/English keyword pairs. Caption windows need not end with speech. The audit detects missing/duplicate captions, overlap, out-of-bounds windows, transcript mismatch, speech coverage and invalid keyword spans. Reading time and absent keyword metadata produce warnings.

Initial configurable heuristic: minimum 3 seconds, Japanese 5 characters/second, English and romaji 2.5 words/second each; sum reading demands across visible lines. These are conservative draft assumptions, not validated learner metrics. Human review overrides estimates with documented rationale.

Claude must integrate independent caption windows and keyword styling into the final renderer. Current FullPilot preview is unchanged and still uses speech-length captions. This module is not yet wired into a production gate or runtime test. Visual phone readability, actual highlighted meaning, pronunciation, furigana, clipping and camera distractions require human review. No automatic rewriting or timing changes.
