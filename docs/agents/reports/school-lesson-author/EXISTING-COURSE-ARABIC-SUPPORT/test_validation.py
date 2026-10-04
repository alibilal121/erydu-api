# -*- coding: utf-8 -*-
import copy
import importlib.util
import json
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('support_validator', ROOT / 'validate_support.py')
validator = importlib.util.module_from_spec(spec)
spec.loader.exec_module(validator)


class ArabicSupportValidation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sources = {c: json.loads((ROOT / (c + '-source.json')).read_text(encoding='utf-8')) for c in ['english-essentials', 'chinese-basics']}
        cls.patches = {c: json.loads((ROOT / (c + '-arabic-patch.json')).read_text(encoding='utf-8')) for c in cls.sources}

    def test_complete_legacy_coverage_and_identity(self):
        counts = [(1711, 604), (713, 150)]
        for (course, source), expected in zip(self.sources.items(), counts):
            result = validator.validate(source, self.patches[course])
            self.assertEqual((result['exercise_support'], result['vocabulary_support']), expected)

    def rejected(self, alter, course='chinese-basics'):
        patch = copy.deepcopy(self.patches[course])
        alter(patch)
        with self.assertRaises(ValueError):
            validator.validate(self.sources[course], patch)

    def test_changed_graded_answer_rejected(self):
        self.rejected(lambda p: p['exercises'][0].update(expected_answer='wrong answer'))

    def test_changed_option_bank_rejected(self):
        self.rejected(lambda p: p['exercises'][0]['expected_options'].append('extra option'))

    def test_missing_or_duplicate_record_rejected(self):
        self.rejected(lambda p: p['exercises'].pop())
        self.rejected(lambda p: p['vocabulary'].append(p['vocabulary'][0]))

    def test_hint_answer_leakage_rejected(self):
        def leak(p):
            e = next(e for e in p['exercises'] if e['expected_type'] == 'multiple-choice' and len(e['expected_answer']) >= 4)
            e['ar']['hint'] = 'الإجابة هي ' + e['expected_answer']
        self.rejected(leak)

    def test_unbalanced_target_direction_rejected(self):
        self.rejected(lambda p: p['exercises'][0]['ar'].update(question='ما معنى \u2068你؟'))

    def test_target_metadata_locale_rewrite_rejected(self):
        self.rejected(lambda p: p['exercises'][0]['expected_metadata'].update(lang='en-US'))

    def test_stale_source_fingerprint_rejected(self):
        self.rejected(lambda p: p.update(source_sha256='not the read snapshot'))

    def test_repeated_filler_hint_rejected(self):
        def repeated(p):
            for e in p['exercises'][:10]:
                e['ar']['hint'] = 'اقرأ السؤال وقارن الخيارات جيدًا.'
        self.rejected(repeated)

    def test_existing_arabic_defaults_remain_identical(self):
        self.rejected(lambda p: p['vocabulary'][0].update(translation_ar='ترجمة بديلة'), 'english-essentials')

    def test_no_database_or_network_dependency(self):
        for script in ['build_support.py', 'validate_support.py']:
            body = (ROOT / script).read_text(encoding='utf-8')
            self.assertNotIn('import requests', body)
            self.assertNotIn('import mysql', body)
            self.assertNotIn('config/database', body)


if __name__ == '__main__':
    unittest.main()
