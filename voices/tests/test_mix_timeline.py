import pathlib
import tempfile
import unittest
import wave
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from mix_timeline import mix_timeline


class MixTimelineTests(unittest.TestCase):
    def make_wav(self, root, name, samples, rate=24000):
        path = root / name
        with wave.open(str(path), "wb") as wav:
            wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
            import array
            wav.writeframes(array.array("h", samples).tobytes())
        return path

    def test_places_lines_at_sample_offsets(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self.make_wav(root, "a.wav", [100, 200])
            self.make_wav(root, "b.wav", [300, 400])
            result = mix_timeline(root, [
                {"id": 1, "audio": "a.wav", "start": 0},
                {"id": 2, "audio": "b.wav", "start": 2 / 24000},
            ], 4 / 24000)
            self.assertEqual(list(result), [100, 200, 300, 400])

    def test_overlapping_lines_are_summed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self.make_wav(root, "a.wav", [1000, -1000])
            self.make_wav(root, "b.wav", [2000, 500])
            result = mix_timeline(root, [
                {"audio": "a.wav", "start": 0},
                {"audio": "b.wav", "start": 0},
            ], 2 / 24000)
            self.assertEqual(list(result), [3000, -500])

    def test_rejects_overrun_and_wrong_format(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self.make_wav(root, "a.wav", [1, 2, 3])
            with self.assertRaises(ValueError):
                mix_timeline(root, [{"audio": "a.wav", "start": 0}], 2 / 24000)
            self.make_wav(root, "bad.wav", [1], rate=16000)
            with self.assertRaises(ValueError):
                mix_timeline(root, [{"audio": "bad.wav", "start": 0}], 1 / 24000)


if __name__ == "__main__":
    unittest.main()
