"""Deterministic PCM16 mono dialogue timeline mixer for VOICEVOX line WAVs."""
import argparse
import array
import json
import pathlib
import wave


def mix_timeline(audio_root: pathlib.Path, lines: list[dict], duration: float, rate: int = 24000) -> array.array:
    if duration <= 0 or rate <= 0:
        raise ValueError("duration and sample rate must be positive")
    total = round(duration * rate)
    accum = array.array("i", [0]) * total
    for line in lines:
        start = float(line["start"])
        if start < 0:
            raise ValueError(f"negative start for line {line.get('id')}")
        path = audio_root / line["audio"]
        with wave.open(str(path), "rb") as wav:
            if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth(), wav.getcomptype()) != (rate, 1, 2, "NONE"):
                raise ValueError(f"unsupported WAV format: {path}")
            samples = array.array("h")
            samples.frombytes(wav.readframes(wav.getnframes()))
        offset = round(start * rate)
        if offset + len(samples) > total:
            raise ValueError(f"audio exceeds timeline: {path}")
        for i, sample in enumerate(samples):
            accum[offset + i] += sample
    # Apply one deterministic global gain if overlapping sources exceed PCM16 headroom.
    peak = max((abs(v) for v in accum), default=0)
    if peak > 32767:
        gain = 32767 / peak
        accum = array.array("i", (round(v * gain) for v in accum))
    return array.array("h", (max(-32768, min(32767, v)) for v in accum))


def write_mix(audio_root: pathlib.Path, timing_path: pathlib.Path, output: pathlib.Path, duration: float, rate: int = 24000) -> None:
    payload = json.loads(timing_path.read_text(encoding="utf-8"))
    if payload.get("status") != "draft-unreviewed":
        raise ValueError("expected explicitly draft/unreviewed timing manifest")
    samples = mix_timeline(audio_root, payload["lines"], duration, rate)
    output.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(output), "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        wav.writeframes(samples.tobytes())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio-root", type=pathlib.Path, required=True)
    parser.add_argument("--timing", type=pathlib.Path)
    parser.add_argument("--output", type=pathlib.Path, required=True)
    parser.add_argument("--duration", type=float, default=300)
    args = parser.parse_args()
    timing = args.timing or args.audio_root / "timing.json"
    write_mix(args.audio_root, timing, args.output, args.duration)
    print(f"Wrote draft PCM16 mix: {args.output}")
