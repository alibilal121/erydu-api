# -*- coding: utf-8 -*-
"""Structural/identity checks; no assertion of native-language or level approval."""
import collections
import hashlib
import json
import pathlib
import re
import sys
import unicodedata


def norm(text):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', str(text)).casefold()).strip()


def validate(source, patch):
    if source['course_id'] != patch['course_id'] or patch['live_applied'] is not False:
        raise ValueError('Wrong course or incorrect authoring deployment flag')
    digest = hashlib.sha256(json.dumps(source, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
    if patch['source_sha256'] != digest:
        raise ValueError('Source snapshot fingerprint changed')
    exercises = {e['id']: e for e in source['exercises']}
    vocabulary = {v['id']: v for v in source['vocabulary']}
    if len(exercises) != len(source['exercises']) or len(vocabulary) != len(source['vocabulary']):
        raise ValueError('Duplicate source ID')
    if {e['id'] for e in patch['exercises']} != set(exercises) or len(patch['exercises']) != len(exercises):
        raise ValueError('Exercise coverage mismatch')
    if {v['id'] for v in patch['vocabulary']} != set(vocabulary) or len(patch['vocabulary']) != len(vocabulary):
        raise ValueError('Vocabulary coverage mismatch')
    hints = collections.Counter()
    for e in patch['exercises']:
        old = exercises[e['id']]
        options = json.loads(old['options']) if isinstance(old['options'], str) else old['options']
        m = json.loads(old['metadata']) if isinstance(old['metadata'], str) else (old['metadata'] or {})
        for expected, field in [('expected_type', 'type'), ('expected_question', 'question'), ('expected_answer', 'correct_answer')]:
            if e[expected] != old[field]:
                raise ValueError('Grading/source identity changed: ' + e['id'])
        if e['expected_options'] != options or e['expected_metadata'] != m:
            raise ValueError('Source options or metadata changed: ' + e['id'])
        if set(e['ar']) < {'question', 'hint', 'feedback'}:
            raise ValueError('Incomplete Arabic support')
        for field in ['question', 'hint', 'feedback']:
            value = e['ar'][field]
            if not isinstance(value, str) or not re.search('[\u0600-\u06ff]', value):
                raise ValueError('Missing Arabic text: ' + e['id'])
            if value.count('\u2068') != value.count('\u2069'):
                raise ValueError('Unbalanced directional runs: ' + e['id'])
            if re.search('[\u0660-\u0669\u06f0-\u06f9]', value):
                raise ValueError('Non-Western digits: ' + e['id'])
        a = norm(e['expected_answer'])
        if e['expected_type'] not in ['match', 'speaking'] and len(a) >= 4 and a in norm(e['ar']['hint']):
            raise ValueError('Full-answer hint leakage: ' + e['id'])
        hints[e['ar']['hint']] += 1
        for key, value in m.get('ar', {}).items():
            if value and e['ar'].get(key) != value:
                raise ValueError('Existing support overwritten: ' + e['id'])
    if any(n >= 10 for n in hints.values()):
        raise ValueError('Repeated filler hint threshold exceeded')
    for v in patch['vocabulary']:
        old = vocabulary[v['id']]
        if v['expected_word'] != old['word'] or v['expected_translation'] != old['translation']:
            raise ValueError('Vocabulary target/base meaning changed')
        if v['expected_translation_ar'] != old['translation_ar']:
            raise ValueError('Stale vocabulary Arabic source')
        if not re.search('[\u0600-\u06ff]', v['translation_ar']):
            raise ValueError('Missing Arabic vocabulary meaning')
        if source['course_id'] == 'english-essentials':
            if v['translation_ar'] != old['translation'] or v.get('example_translation_ar') != old['example_translation']:
                raise ValueError('English legacy Arabic meaning/example not retained')
    return {'course': patch['course_id'], 'exercise_support': len(exercises), 'vocabulary_support': len(vocabulary),
            'source_identity': 'preserved', 'native_review': 'pending'}


if __name__ == '__main__':
    root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else __file__).resolve()
    if root.is_file():
        root = root.parent
    for course in ['english-essentials', 'chinese-basics']:
        source = json.loads((root / (course + '-source.json')).read_text(encoding='utf-8'))
        patch = json.loads((root / (course + '-arabic-patch.json')).read_text(encoding='utf-8'))
        print(json.dumps(validate(source, patch)))
