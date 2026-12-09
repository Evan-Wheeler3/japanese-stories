# Local Japanese voice workflow

Start a local VOICEVOX engine. Run `python3 voices/voice_audition.py --list` to inspect actual installed speakers. Audition candidates and document per-voice commercial rights, attribution and fluent review. Copy speakers.example.json to a local speakers.json and replace null values with approved integer speaker IDs. Do not commit private recordings.

From repo root: `python3 voices/build_episode.py episodes/001-missing-wallet --speakers voices/speakers.json --out engine/public/audio/pilot`.

The script produces WAV files, synthesis query JSON and timing.json. It measures actual WAV duration and rejects dialogue exceeding scene windows. Mouth timings are approximate synthesis-query timings, not verified phoneme alignment. The Remotion DialogueLayer supports audio and Japanese/bilingual subtitles; it is not yet connected to the pilot composition. No audio generated or heard in this session. No voice selected or licensed yet. Review naturalness, accent, pronunciation and speed before publishing.

## Kana draft lines (cat-clue sequence)
`--dialogue dialogue.kana-draft.json` reads the kana-first script. Text with furigana markup is synthesised from the marked reading (`{下|した}` is sent as した), so the engine never chooses a kanji reading itself. `--ids` limits generation to the listed lines. timing.json now also records each line's `duration`, the `spoken` text, and per-mora times (`moras`), which the sequence uses to time keyword highlights.

From the repo root: `python3 voices/build_episode.py episodes/001-missing-wallet --dialogue dialogue.kana-draft.json --ids 24,25,26,27,28,29 --speakers voices/speakers.json --out engine/public/audio/cat-clue --speed 0.85 --phrase-gap 0.25`

Draft voices: Haru is VOICEVOX speaker 11 (玄野武宏, ノーマル, about 128 Hz average) and Yui is speaker 2 (四国めたん, ノーマル). The owner found speaker 13 (青山龍星, about 101 Hz) too deep to imitate, so it was replaced in the cat-clue sequence; the existing test video still uses 13. The owner chose speaker 11 for Haru on 2026-12-09, from an audition of speakers 13, 11, 21 and 12. Episode 1 voices: fluent review passed (reported by the owner, 2026-12-09); licence check in LICENSING.md (both voices confirmed).

Learner pacing (owner request, 2026-12-09): `--speed 0.85 --phrase-gap 0.25` slows speech and adds 0.25 s of silence between accent phrases (word groups such as もうふの / したを / みてください) that have no punctuation pause, so learners can hear each word and the breaks between words. Before publication, the owner must confirm each character's VOICEVOX terms of use (commercial use and the required credit, e.g. "VOICEVOX:青山龍星"), and a fluent reviewer must check pronunciation and accent.

Per-character settings (2026-12-09): the speakers file maps a character to a style ID or to {"id", "speed", "gap", "intonation", "pitch"}. Haru (owner's choice from audition version D): {"id": 11, "speed": 0.9, "gap": 0.0, "intonation": 1.6}. Yui: 2, with the default --speed 0.85 --phrase-gap 0.25. The changed Haru audio needs a fluent re-check before publication.
