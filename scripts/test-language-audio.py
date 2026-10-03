import importlib.util, io, json, pathlib, tempfile, unittest, wave
from unittest.mock import patch
spec = importlib.util.spec_from_file_location("audio",pathlib.Path(__file__).parent / "generate-language-audio.py")
audio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audio)
class AudioSafetyTests(unittest.TestCase):
    def test_existing_american_english_locale_is_preserved(self):
        self.assertEqual(audio.payload({"locale":"en-US","text":"Hello"})["voice"]["languageCode"],"en-US")
    def test_unsupported_locale(self):
        with self.assertRaises(ValueError): audio.payload({"locale":"xx","text":"Hola"})
    def test_empty_transcript(self):
        with self.assertRaises(ValueError): audio.payload({"locale":"es-ES","text":" "})
    def test_locale_voice_mismatch(self):
        with self.assertRaises(ValueError): audio.payload({"locale":"es-ES","text":"Hola","voice":"en-GB-Chirp3-HD-Aoede"})
    def test_multibyte_input_limit(self):
        with self.assertRaises(ValueError): audio.payload({"locale":"ja-JP","text":"あ"*1501})
    def test_pitch_preserving_pace_payload(self):
        self.assertEqual(audio.payload({"locale":"es-ES","text":"Hola","rate":0.8})["audioConfig"],{"audioEncoding":"LINEAR16","speakingRate":0.8})
    def test_rate_limit(self):
        with self.assertRaises(ValueError): audio.payload({"locale":"es-ES","text":"Hola","rate":2.1})
    def test_deduplication_does_not_mix_languages_or_speed(self):
        p = audio.payload({"locale":"es-ES","text":"Hola"})
        q = audio.payload({"locale":"es-ES","text":"Hola","rate":0.8})
        self.assertNotEqual(audio.fingerprint(p),audio.fingerprint(q))
    def test_owner_no_billing_blocks_api_even_with_credentials(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder) / "queue.json"
            path.write_text(json.dumps({"items":[{"locale":"es-ES","text":"Hola"}]}))
            class Args:
                queue = str(path)
                output = folder
                execute = True
                max_characters = 100
            with patch.dict(audio.os.environ,{"GOOGLE_TTS_API_KEY":"test-not-a-real-key"},clear=True),patch.object(audio,"call_api") as call:
                with self.assertRaises(ValueError): audio.run(Args())
                call.assert_not_called()
    def test_corrupt_wav_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder) / "bad.wav"
            path.write_bytes(b"invalid")
            with self.assertRaises((wave.Error,EOFError)): audio.validate_wav(path)
    def test_valid_wav_reports_actual_native_sample_rate(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder) / "good.wav"
            with wave.open(str(path),"wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\x00\x00"*240)
            self.assertEqual(audio.validate_wav(path)["sample_rate"],24000)
if __name__ == "__main__": unittest.main()
