import json
import pathlib
import tempfile
import unittest
import wave
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from episode_qc import audit


class EpisodeQCTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.tmp.name)
        self.episode = self.root / "episode"
        self.audio = self.root / "audio"
        self.episode.mkdir(); self.audio.mkdir()
        self.line = {"id": 1, "start": 0, "end": 1, "speaker": "Haru",
                     "ja": "こんにちは", "en": "Hello", "action": "Wave"}
        (self.episode / "dialogue.json").write_text(json.dumps({
            "status": "draft-needs-fluent-review", "lines": [self.line]}), encoding="utf-8")
        self.write_wav()
        self.write_manifest()

    def tearDown(self):
        self.tmp.cleanup()

    def write_wav(self, rate=24000, channels=1, width=2):
        path = self.audio / "line-001.wav"
        with wave.open(str(path), "wb") as wav:
            wav.setnchannels(channels); wav.setsampwidth(width); wav.setframerate(rate)
            wav.writeframes(b"\0" * rate * channels * width)
    def write_manifest(self, **changes):
        item = {"id": 1, "start": 0, "end": 1, "speaker": "Haru",
                "ja": "こんにちは", "en": "Hello", "audio": "line-001.wav"}
        item.update(changes)
        (self.audio / "timing.json").write_text(json.dumps({
            "status": "draft-unreviewed", "lines": [item]}), encoding="utf-8")

    def test_passes_matching_draft_audio(self):
        self.assertEqual(audit(self.episode, self.audio)["status"], "pass")
    def test_rejects_transcript_mismatch(self):
        self.write_manifest(ja="違う")
        self.assertIn("ja differs", " ".join(audit(self.episode, self.audio)["errors"]))
    def test_rejects_missing_audio(self):
        (self.audio / "line-001.wav").unlink()
        self.assertEqual(audit(self.episode, self.audio)["status"], "fail")
    def test_rejects_wrong_sample_format(self):
        self.write_wav(rate=16000)
        self.assertIn("PCM16 mono 24 kHz", " ".join(audit(self.episode, self.audio)["errors"]))
    def test_rejects_approved_status_claim(self):
        (self.audio / "timing.json").write_text(json.dumps({
            "status": "approved", "lines": []}), encoding="utf-8")
        self.assertEqual(audit(self.episode, self.audio)["status"], "fail")


if __name__ == "__main__":
    unittest.main()
