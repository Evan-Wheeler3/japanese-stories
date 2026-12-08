# Selective Hold Up migration

Reviewed upstream templates/holdup/remotion/package.json, templates/holdup/run_mac.sh and tools/check-pacing.py. Remotion 4.0.544 and React 18.3.1 are the upstream pinned versions. Reuse the dependency baseline, not the Three.js scene stack. Adapt render script to 1920x1080 at 30 fps, with 960x540 proof; do not invoke Hold Up Studio registration. Replace English words-per-second and short-form cut thresholds with measured Japanese line timing and intentional learner pauses. No upstream code copied yet. Keep original MIT notices for any copied code. Do not migrate reference imagery or private voice assets.

Pilot dialogue imported as draft scene windows; do not use these windows as actual speech alignment. Native review and audio measurements required. Original Python prototype remains a local reference pending import.
