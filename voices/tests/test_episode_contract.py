import json
import pathlib
import tempfile
import unittest
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from episode_contract import EpisodeContractError, load_episode, load_speakers


class EpisodeContractTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.tmp.name)
        self.episode = self.root / "episode"
        self.episode.mkdir()
        self.payload = {
            "status": "draft-needs-fluent-review",
            "lines": [{
                "id": 1, "start": 0, "end": 3, "speaker": "Haru",
                "ja": "こんにちは。", "en": "Hello.", "action": "Wave"
            }]
        }
        (self.episode / "dialogue.json").write_text(json.dumps(self.payload), encoding="utf-8")
        self.speakers = self.root / "speakers.json"
        self.speakers.write_text(json.dumps({"Haru": 13}), encoding="utf-8")

    def tearDown(self):
        self.tmp.cleanup()

    def test_loads_valid_episode_and_derives_duration(self):
        payload, duration = load_episode(self.episode)
        self.assertEqual(len(payload["lines"]), 1)
        self.assertEqual(duration, 3.0)
        self.assertEqual(load_speakers(self.speakers, payload["lines"])["Haru"], 13)

    def test_rejects_duplicate_ids(self):
        self.payload["lines"].append(dict(self.payload["lines"][0]))
        (self.episode / "dialogue.json").write_text(json.dumps(self.payload), encoding="utf-8")
        with self.assertRaisesRegex(EpisodeContractError, "duplicate line id"):
            load_episode(self.episode)

    def test_rejects_invalid_time_and_missing_learning_text(self):
        self.payload["lines"][0]["end"] = 0
        (self.episode / "dialogue.json").write_text(json.dumps(self.payload), encoding="utf-8")
        with self.assertRaisesRegex(EpisodeContractError, "invalid time window"):
            load_episode(self.episode)
        self.payload["lines"][0]["end"] = 3
        self.payload["lines"][0]["ja"] = " "
        (self.episode / "dialogue.json").write_text(json.dumps(self.payload), encoding="utf-8")
        with self.assertRaisesRegex(EpisodeContractError, "ja"):
            load_episode(self.episode)

    def test_rejects_unreviewed_status_change_and_missing_speaker(self):
        self.payload["status"] = "approved"
        (self.episode / "dialogue.json").write_text(json.dumps(self.payload), encoding="utf-8")
        with self.assertRaisesRegex(EpisodeContractError, "draft-needs-fluent-review"):
            load_episode(self.episode)
        self.payload["status"] = "draft-needs-fluent-review"
        (self.episode / "dialogue.json").write_text(json.dumps(self.payload), encoding="utf-8")
        self.speakers.write_text(json.dumps({}), encoding="utf-8")
        with self.assertRaisesRegex(EpisodeContractError, "speaker"):
            load_speakers(self.speakers, self.payload["lines"])


if __name__ == "__main__":
    unittest.main()
