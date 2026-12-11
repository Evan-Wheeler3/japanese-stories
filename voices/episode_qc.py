"""Machine-checkable QC for a generated draft episode audio package.

Structural/audio integrity only. This does not assess Japanese correctness,
pronunciation, translation quality, visual readability, or creative approval.
"""
import argparse
import json
import math
import pathlib
import wave


def audit(episode_dir: pathlib.Path, audio_dir: pathlib.Path) -> dict:
    source = json.loads((episode_dir / "dialogue.json").read_text(encoding="utf-8"))
    manifest = json.loads((audio_dir / "timing.json").read_text(encoding="utf-8"))
    errors = []
    if source.get("status") != "draft-needs-fluent-review":
        errors.append("source dialogue is not marked draft-needs-fluent-review")
    if manifest.get("status") != "draft-unreviewed":
        errors.append("timing manifest is not marked draft-unreviewed")
    src = {line.get("id"): line for line in source.get("lines", [])}
    generated = manifest.get("lines")
    if not isinstance(generated, list) or not generated:
        errors.append("timing manifest lines must be a non-empty array")
        generated = []
    seen = set()
    checked_audio = 0
    rate = 24000
    for item in generated:
        line_id = item.get("id")
        if not isinstance(line_id, int) or isinstance(line_id, bool) or line_id in seen:
            errors.append(f"invalid or duplicate generated line id: {line_id!r}")
            continue
        seen.add(line_id)
        original = src.get(line_id)
        if original is None:
            errors.append(f"generated line {line_id} has no source dialogue")
            continue
        for field in ("speaker", "ja", "en"):
            if item.get(field) != original.get(field):
                errors.append(f"line {line_id} {field} differs from source dialogue")
        start, end = item.get("start"), item.get("end")
        if (not isinstance(start, (int, float)) or isinstance(start, bool) or
            not isinstance(end, (int, float)) or isinstance(end, bool) or
            not math.isfinite(start) or not math.isfinite(end) or
            start < original["start"] or end <= start or end > original["end"]):
            errors.append(f"line {line_id} has invalid generated timing window")
        audio_name = item.get("audio")
        if not isinstance(audio_name, str) or pathlib.PurePath(audio_name).name != audio_name:
            errors.append(f"line {line_id} has unsafe or missing audio filename")
            continue
        path = audio_dir / audio_name
        try:
            with wave.open(str(path), "rb") as wav:
                params = (wav.getframerate(), wav.getnchannels(), wav.getsampwidth(), wav.getcomptype())
                if params != (rate, 1, 2, "NONE"):
                    errors.append(f"line {line_id} WAV must be PCM16 mono 24 kHz")
                seconds = wav.getnframes() / wav.getframerate()
                if abs((end - start) - seconds) > 1 / rate + 0.002:
                    errors.append(f"line {line_id} manifest duration does not match WAV")
                checked_audio += 1
        except (OSError, wave.Error, ZeroDivisionError) as exc:
            errors.append(f"line {line_id} audio unreadable: {exc}")
    missing = set(src) - seen
    if missing:
        errors.append("missing generated dialogue IDs: " + ", ".join(map(str, sorted(missing))))
    return {"status": "pass" if not errors else "fail",
            "source_lines": len(src), "generated_lines": len(generated),
            "audio_files_checked": checked_audio, "errors": errors,
            "scope": "structural and audio integrity only; human language and creative review required"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--episode", type=pathlib.Path, required=True)
    parser.add_argument("--audio", type=pathlib.Path, required=True)
    parser.add_argument("--report", type=pathlib.Path)
    args = parser.parse_args()
    report = audit(args.episode, args.audio)
    rendered = json.dumps(report, ensure_ascii=False, indent=2)
    print(rendered)
    if args.report:
        args.report.write_text(rendered + "\n", encoding="utf-8")
    raise SystemExit(0 if report["status"] == "pass" else 1)
