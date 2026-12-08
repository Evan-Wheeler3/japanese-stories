# Local Japanese voice workflow

Start a local VOICEVOX engine. Run `python3 voices/voice_audition.py --list` to inspect actual installed speakers. Audition candidates and document per-voice commercial rights, attribution and fluent review. Copy speakers.example.json to a local speakers.json and replace null values with approved integer speaker IDs. Do not commit private recordings.

From repo root: `python3 voices/build_episode.py episodes/001-missing-wallet --speakers voices/speakers.json --out engine/public/audio/pilot`.

The script produces WAV files, synthesis query JSON and timing.json. It measures actual WAV duration and rejects dialogue exceeding scene windows. Mouth timings are approximate synthesis-query timings, not verified phoneme alignment. The Remotion DialogueLayer supports audio and Japanese/bilingual subtitles; it is not yet connected to the pilot composition. No audio generated or heard in this session. No voice selected or licensed yet. Review naturalness, accent, pronunciation and speed before publishing.
