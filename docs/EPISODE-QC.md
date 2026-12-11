# Generated episode QC

The preview workflow runs `voices/episode_qc.py` after local VOICEVOX synthesis and before rendering. The gate checks:

- source and timing manifests remain explicitly draft/unreviewed;
- generated IDs cover the source dialogue exactly once;
- speaker, Japanese and English values match the source;
- generated audio paths are plain filenames, not traversal paths;
- generated timing stays within each provisional scene window;
- WAV files are readable PCM16 mono at 24 kHz;
- manifest audio durations agree with decoded WAV frame counts.

A JSON report can be written with `--report PATH`; any error exits nonzero. These checks do not assess language correctness, pronunciation, translation nuance, reading holds, caption readability, animation, voice rights or creative quality. Those require fluent Japanese and owner review. Caption QA remains a separate renderer-facing audit and must not be represented as having visually inspected the output.
