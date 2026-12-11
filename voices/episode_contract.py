"""Reusable validation for episode dialogue packages.

This validates structure only. It does not approve Japanese, translations, timing,
voice licensing, creative direction, or publication.
"""
import json
import math
import pathlib


class EpisodeContractError(ValueError):
    pass


def load_episode(episode_dir: pathlib.Path) -> tuple[dict, float]:
    path = episode_dir / "dialogue.json"
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise EpisodeContractError(f"cannot read {path}: {exc}") from exc

    if payload.get("status") != "draft-needs-fluent-review":
        raise EpisodeContractError("dialogue status must remain draft-needs-fluent-review")
    lines = payload.get("lines")
    if not isinstance(lines, list) or not lines:
        raise EpisodeContractError("dialogue.lines must be a non-empty array")

    seen = set()
    duration = 0.0
    for index, line in enumerate(lines):
        if not isinstance(line, dict):
            raise EpisodeContractError(f"line {index + 1} must be an object")
        line_id = line.get("id")
        if isinstance(line_id, bool) or not isinstance(line_id, int) or line_id < 1:
            raise EpisodeContractError(f"line {index + 1} id must be a positive integer")
        if line_id in seen:
            raise EpisodeContractError(f"duplicate line id: {line_id}")
        seen.add(line_id)
        for field in ("speaker", "ja", "en", "action"):
            if not isinstance(line.get(field), str) or not line[field].strip():
                raise EpisodeContractError(f"line {line_id} requires non-empty {field}")
        for field in ("start", "end"):
            value = line.get(field)
            if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
                raise EpisodeContractError(f"line {line_id} {field} must be a finite number")
        if line["start"] < 0 or line["end"] <= line["start"]:
            raise EpisodeContractError(f"line {line_id} has an invalid time window")
        duration = max(duration, float(line["end"]))

    if len(seen) != len(lines):
        raise EpisodeContractError("line IDs must be unique")
    return payload, duration


def load_speakers(path: pathlib.Path, lines: list[dict]) -> dict:
    try:
        speakers = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise EpisodeContractError(f"cannot read speaker map {path}: {exc}") from exc
    if not isinstance(speakers, dict):
        raise EpisodeContractError("speaker map must be a JSON object")
    for name in {line["speaker"] for line in lines}:
        speaker_id = speakers.get(name)
        if isinstance(speaker_id, bool) or not isinstance(speaker_id, int) or speaker_id < 0:
            raise EpisodeContractError(f"speaker {name!r} requires a non-negative integer ID")
    return speakers
