# Mandatory learning visual direction

These rules apply to all future episodes and Claude/Codex handoffs. The existing test video is a baseline, not a quality benchmark; do not rerender it merely to implement this document.

## Text and reading time
- Display Japanese prominently: kanji, hiragana, katakana and romaji where used must be large, high contrast and legible on a phone. Keep English translations clearly readable alongside the Japanese in bilingual segments. Preserve Japanese-only and recall modes when intentionally used.
- Highlight and/or underline key learning words in Japanese and their corresponding English meaning. Use consistent emphasis, not color alone. Do not imply incorrect one-to-one translations.
- Hold text long enough for a beginner to read the Japanese, any reading aid, and the English translation. Speech duration alone is not sufficient. Keep captions visible across camera cuts where necessary; extend the shot or add a reading hold instead of rushing. Check actual playback at normal speed on a phone.
- Proposed initial QA baseline (tunable after learner testing): at least 3 seconds per short bilingual cue; longer cues require more time. No clipping, overlap, tiny type, or distracting motion behind text. Use reviewed furigana/romaji where appropriate, never invented readings. Owner decision 2026-12-09: kana-first text, only allowlisted basic kanji, and furigana on every kanji (docs/KANJI-POLICY.md).
- Owner decision 2026-12-09: call things by their real Japanese name in the English too, so learners learn the actual word. Japanese foods and other items with no true English equivalent keep their Japanese name in romaji (おにぎり = "onigiri", not "rice ball"), in captions, keyword emphasis, recap cards, titles and descriptions, in every episode. Ordinary words with a true English translation are translated as usual (おちゃ = "tea", ツナ = "tuna").

## Speech for learners
- Owner decision 2026-12-09: learner dialogue is spoken slowly enough to repeat (about 0.85 of the voice's natural speed), with a short audible break (about 0.25 s) between word groups, so each word and the boundaries between words can be heard.
- Owner decision 2026-12-09 (after hearing Episode 1): Haru sounded robotic and monotone with those settings. His voice uses about 0.9 speed, no added gaps and livelier intonation (VOICEVOX intonationScale 1.6), so it flows naturally while staying a little slower than normal speech. Yui keeps 0.85 speed with 0.25 s gaps unless the owner decides otherwise. Settings are per character in the speakers file (voices/build_episode.py).
- Owner decision 2026-12-09: very light background piano is allowed. It must be original or licensed, sit well under the dialogue, and dip further whenever someone speaks, so it never competes with words learners are listening for. Sound effects sit under the dialogue too.
- Owner decision 2026-12-09: after the story, a short recap reinforces the target words (keyword cards with a repeat-after-me pause, key phrases replayed with a pause, and a short quiz). It counts as education, not padding.
- Prefer voices in a natural, easy-to-imitate pitch range for the character. Avoid very deep or exaggerated voices for lines learners are meant to repeat.
- Captions stay on screen after the speech ends, so the learner can read the line after hearing it.

## Animation and camera
- Avoid stagnant scenes and minimal token movements. Give characters purposeful actions, natural transitions, facial reactions and object interactions. Plan movement throughout each shot, including dialogue gaps.
- Use smooth lateral camera movement, pans, push-ins, pullbacks and reframing to direct attention. Camera motion must serve comprehension, not distract or make captions hard to read. No mandatory arbitrary cut interval.
- Use stable screen-space captions independent of world-camera movement.
- When a sentence or target vocabulary refers to a visible object, consider a light-blue outline with a soft drop shadow around that specific object. Time the emphasis to the relevant spoken word and reading window. Track the object as it moves; avoid highlighting unrelated objects or obscuring silhouettes. Suggested starting color #8ED8FF; tune contrast to scene.
- Owner decision 2026-12-09 (Episode 2): give episodes a Japanese feel and some drama: manga-style marks on reactions, katakana sound words near their source, a title banner at the start and focus lines on big moments (src/fx/manga.ts). They must not cover faces, captions or each other. New on-screen Japanese needs fluent review.
- Owner decision 2026-12-09: when a word kept in Japanese (e.g. onigiri) is first spoken, a picture card pops up in a corner with a large, instantly recognisable drawing and the word, for about 3 seconds.
- Props must read as the real object and sit where it would in life (e.g. a cross-body bag at the hip; a cat peeks out of the bag opening, never floats over a face).
- Coordinate text emphasis, object emphasis, gaze, gesture and camera direction so they reinforce the same meaning.

## Claude handoff and acceptance
Claude owns creative implementation choices within these rules. For each new scene, document the learning target, caption hold, character action, camera movement and object highlight (or reason not needed). Review a representative 30-second sequence before scaling to a full episode (from Episode 3, owner decision 2026-12-09: for episodes built from the shared assets, the owner reviews the full draft instead; see PRODUCTION-PIPELINE.md). Reject unreadable captions, distracting camera movement, static staging and misleading vocabulary highlights. Fluent Japanese and owner approval remain mandatory. No publication without approval.
