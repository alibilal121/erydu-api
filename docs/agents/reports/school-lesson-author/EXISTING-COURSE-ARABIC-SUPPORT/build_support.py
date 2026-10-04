# -*- coding: utf-8 -*-
"""Offline Arabic support authoring for two legacy curricula; never writes a DB."""
import argparse
import collections
import hashlib
import json
import pathlib
import re
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent
FSI, PDI = '\u2068', '\u2069'


def isolate(text):
    return FSI + text + PDI


def normalize(text):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', str(text)).casefold()).strip()


def read_tsv(name):
    pairs = [line.split('\t', 1) for line in (ROOT / name).read_text(encoding='utf-8').splitlines() if line]
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError('Duplicate authored dictionary key: ' + name)
    return result


def metadata(value):
    if value is None:
        return {}
    return json.loads(value) if isinstance(value, str) else value


def build(source, chinese_words, chinese_phrases):
    chinese = source['course_id'] == 'chinese-basics'
    vocab = source['vocabulary']
    vocab_by_id = {v['id']: v for v in vocab}
    lessons = {l['id']: l for l in source['lessons']}
    meanings = dict(chinese_phrases) if chinese else read_tsv('english-phrases.tsv')
    word_ar = {}
    example_ar = collections.defaultdict(set)
    vocabulary_patch = []
    for v in vocab:
        ar = chinese_words[v['word']] if chinese else v['translation']
        if not re.search('[\u0600-\u06ff]', ar):
            raise ValueError('Missing Arabic meaning: ' + v['id'])
        word_ar[v['word']] = ar
        if chinese:
            if v['translation'] in meanings and meanings[v['translation']] != ar:
                raise ValueError('Ambiguous source meaning: ' + v['translation'])
            meanings[v['translation']] = ar
        if v.get('example_sentence') and v.get('example_translation'):
            example_ar[normalize(v['example_sentence'])].add(v['example_translation'])
        patch = {'id': v['id'], 'expected_word': v['word'],
                 'expected_translation': v['translation'],
                 'expected_translation_ar': v['translation_ar'],
                 'translation_ar': ar,
                 'provenance': 'original-authoring' if chinese else 'existing-Arabic-default',
                 'review': 'INDEPENDENT_ARABIC_REVIEW_PENDING'}
        if not chinese:
            old = v.get('example_translation')
            if old and re.search('[\u0600-\u06ff]', old):
                patch.update(expected_example_translation=old,
                             expected_example_translation_ar=v['example_translation_ar'],
                             example_translation_ar=old)
        vocabulary_patch.append(patch)

    def arabic_meaning(text):
        if re.search('[\u0600-\u06ff]', text):
            return text
        if text in meanings:
            return meanings[text]
        if text in word_ar:
            return word_ar[text]
        possible = example_ar.get(normalize(text), set())
        if len(possible) == 1:
            return next(iter(possible))
        raise ValueError('Meaning needs explicit authoring: ' + repr(text))

    exercise_patch = []
    unresolved = []
    hints = collections.Counter()
    for e in source['exercises']:
        q, typ = e['question'], e['type']
        quotes = re.findall(r'"([^"\n]+)"', q)
        options = json.loads(e['options']) if isinstance(e['options'], str) else e['options']
        m = metadata(e['metadata'])
        refs = [vocab_by_id[v] for v in m.get('vocab_ids', []) if v in vocab_by_id]
        lang_name = 'الصينية' if chinese else 'الإنجليزية'
        if q.startswith('What does ') and len(quotes) == 1:
            term = isolate(quotes[0])
            aq = 'ما معنى ' + term + '؟'
            ah = 'استدعِ استعمال ' + term + ' في سياقه؛ ابحث عن المعنى، لا عن تشابه شكل الكلمات.'
        elif q.startswith('How do you say ') and len(quotes) == 1:
            meaning = arabic_meaning(quotes[0])
            aq = 'كيف تقول «' + meaning + '» ب' + lang_name + '؟'
            ah = 'حدّد التعبير الذي يؤدّي معنى «' + meaning + '»؛ قارن وظيفة الخيارات قبل الاختيار.'
        elif typ == 'listening' and q.startswith('Listen and choose'):
            aq = 'استمع واختر المعنى الصحيح.'
            context = lessons[e['lesson_id']]['title_ar']
            ah = 'استمع إلى المقطع كاملًا، ثم قارنه بالسياق الذي تدربت عليه في «' + context + '». لا تختَر قبل انتهاء الصوت.'
        elif q.startswith('Say ') and len(quotes) == 1:
            if chinese:
                aq = 'انطق بالصينية التعبير الذي يعني «' + arabic_meaning(quotes[0]) + '».'
                pinyin = m.get('pinyin')
                ah = ('تدرّب على النطق والبن يِن: ' + isolate(pinyin) + '. انتبه إلى علامات النغمات.') if pinyin else 'استدعِ نطق التعبير الذي يعني «' + arabic_meaning(quotes[0]) + '»، ثم سجّل إجابتك.'
            else:
                aq = 'انطق بالإنجليزية: ' + isolate(quotes[0]) + '.'
                try:
                    meaning = arabic_meaning(quotes[0])
                    ah = 'المعنى المقصود: «' + meaning + '». انطق التعبير كاملًا دون إضافة كلمات.'
                except ValueError:
                    ah = 'تدرّب على التعبير المعروض، ثم انطقه كاملًا بنبرة طبيعية.'
        elif q.startswith('Arrange to say ') and len(quotes) == 1:
            meaning = arabic_meaning(quotes[0])
            aq = 'رتّب الكلمات لتعبّر عن: «' + meaning + '».'
            ah = 'ابدأ بتحديد مَن تتحدث عنه في «' + meaning + '»، ثم ضع الفعل وما يرتبط به في موضعه. استعمل كل قطعة مرة واحدة.'
        elif typ == 'fill-blank' and q.startswith('Complete: '):
            body = q[len('Complete: '):]
            gloss_match = re.search(r'\(([^()]*)\)\s*$', body)
            gloss = gloss_match.group(1) if gloss_match else ''
            if not re.search('[\u0600-\u06ff]', gloss):
                raise ValueError('Fill-blank needs Arabic gloss: ' + e['id'])
            english = body[:gloss_match.start()].strip()
            aq = 'أكمل: ' + isolate(english) + '. المعنى: «' + gloss + '».'
            if re.search(r'\b(yesterday|last|ago)\b', english, re.I):
                strategy = 'قرينة الزمن تدل على الماضي؛ قارن صيغ الفعل قبل اختيار الكلمة.'
            elif re.search(r'\b(a|an|the)\b', english, re.I) or e['correct_answer'] in ['a', 'an', 'the']:
                strategy = 'انتبه إلى الاسم والصوت الذي يبدأ به، وإلى ما إذا كان معروفًا أو غير محدد.'
            elif e['correct_answer'] in ['am', 'is', 'are', 'was', 'were']:
                strategy = 'حدّد الفاعل والزمن، ثم اختر صيغة الربط التي توافقهما.'
            elif e['correct_answer'] in ['do', 'does', 'did', "don't", "doesn't", "didn't"]:
                strategy = 'حدّد الفاعل والزمن وما إذا كانت الجملة سؤالًا أو نفيًا، ثم راجع الفعل المساعد.'
            else:
                strategy = 'حدّد نوع الكلمة التي يحتاجها الفراغ، ثم قارن المعنى والقواعد في الخيارات.'
            ah = 'المعنى المطلوب: «' + gloss + '». ' + strategy
        elif typ == 'true-false' and len(quotes) == 2:
            claimed = arabic_meaning(quotes[1])
            aq = 'هل يعني ' + isolate(quotes[0]) + ' «' + claimed + '»؟'
            ah = 'قارن معنى ' + isolate(quotes[0]) + ' بالترجمة المعروضة؛ افحص الجملة أو التعبير كله قبل الحكم.'
        elif typ == 'match':
            if 'pinyin and meaning' in q:
                aq = 'طابق كل رمز صيني مع البن يِن ومعناه.'
            elif 'pinyin' in q:
                aq = 'طابق كل رمز صيني مع كتابته بالبن يِن.'
            elif q.startswith('Review:'):
                aq = 'مراجعة: طابق كل كلمة إنجليزية مع معناها.'
            else:
                aq = 'طابق كل تعبير صيني مع معناه.' if chinese else 'طابق كل كلمة إنجليزية مع معناها.'
            first = str(options[0])
            ah = 'ابدأ بالبحث عن ' + ('نطق ' if 'pinyin' in q else 'معنى ') + isolate(first) + ' الذي تعرفه، ثم افحص بقية الأزواج واحدًا واحدًا.'
        else:
            raise ValueError('Unrecognized prompt: ' + e['id'])

        if typ == 'true-false':
            verdict = 'صحيحة' if e['correct_answer'] == 'true' else 'غير صحيحة'
            af = 'العبارة ' + verdict + '.'
            try:
                af += ' المعنى الصحيح لـ' + isolate(quotes[0]) + ': «' + arabic_meaning(quotes[0]) + '».'
            except ValueError:
                af += ' راجع الجملة كاملة؛ صحة بعض كلماتها لا تجعل الترجمة كلها صحيحة.'
                unresolved.append({'id': e['id'], 'area': 'feedback-explanation', 'reason': 'No unambiguous stored translation of whole proposition; verdict copied from existing answer, not independently reviewed.'})
        elif typ == 'match':
            pairs = []
            for i in range(0, len(options), 2):
                left, right = str(options[i]), str(options[i+1])
                if 'pinyin and meaning' in q and ' — ' in right:
                    pinyin, meaning = right.split(' — ', 1)
                    pairs.append(isolate(left) + ' ↔ ' + isolate(pinyin) + '؛ «' + arabic_meaning(meaning) + '»')
                elif 'pinyin' in q:
                    pairs.append(isolate(left) + ' ↔ ' + isolate(right))
                else:
                    pairs.append(isolate(left) + ' ↔ «' + arabic_meaning(right) + '»')
            af = 'الأزواج المطلوبة: ' + '؛ '.join(pairs) + '.'
        elif typ in ['multiple-choice', 'listening']:
            answer = e['correct_answer']
            try:
                meaning = arabic_meaning(answer)
                af = ('المعنى المطلوب: «' + meaning + '».' if typ == 'listening' or q.startswith('What does ') else 'التعبير المطلوب: ' + isolate(answer) + '. معناه: «' + meaning + '».')
            except ValueError:
                af = 'التعبير المطلوب: ' + isolate(answer) + '.'
        else:
            af = ('الكلمة التي تكمل الجملة: ' if typ == 'fill-blank' else 'التعبير المطلوب: ') + isolate(e['correct_answer']) + '.'
            if quotes:
                try:
                    af += ' المعنى: «' + arabic_meaning(quotes[0]) + '».'
                except ValueError:
                    pass
        # Do not turn an inherited leaking English hint into Arabic. Avoid full-answer leakage,
        # including meanings supplied by a lesson title in listening hints.
        answer = normalize(e['correct_answer'])
        if typ not in ['match', 'speaking'] and len(answer) >= 4 and answer in normalize(ah):
            ah = 'اقرأ المطلوب كاملًا وقارن الخيارات حسب المعنى والقواعد؛ لا تعتمد على التشابه في الكتابة.'
            unresolved.append({'id': e['id'], 'area': 'hint', 'reason': 'Specific draft hint risked repeating the graded answer; neutral strategy substituted for independent review.'})
        hints[ah] += 1
        ar = {'question': aq, 'hint': ah, 'feedback': af}
        existing_ar = m.get('ar')
        # An already filled field belongs to the live version; do not silently overwrite it.
        if isinstance(existing_ar, dict):
            ar = {**ar, **{k: v for k, v in existing_ar.items() if v}}
        exercise_patch.append({'id': e['id'], 'expected_type': typ,
                               'expected_question': q, 'expected_answer': e['correct_answer'],
                               'expected_options': options, 'expected_metadata': m,
                               'ar': ar, 'review': 'INDEPENDENT_ARABIC_REVIEW_PENDING'})

    return {'course_id': source['course_id'], 'source_sha256': hashlib.sha256(json.dumps(source, sort_keys=True, ensure_ascii=False).encode()).hexdigest(),
            'status': 'AUTHORING_DRAFT / independent language and Arabic review pending',
            'live_applied': False, 'vocabulary': vocabulary_patch, 'exercises': exercise_patch,
            'unresolved': unresolved, 'repeated_hints': [{'hint': k, 'count': v} for k, v in hints.items() if v >= 10],
            'preserved': ['ids', 'grading options', 'correct answers', 'recordings', 'speech locales', 'progress'],
            'remaining': ['translated grading-safe option labels', 'native accuracy and level review', 'authenticated web/Flutter/RTL verification', 'advanced courses', 'missing recordings']}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output-root', type=pathlib.Path, default=ROOT)
    args = parser.parse_args()
    chinese_words, chinese_phrases = read_tsv('chinese-meanings.tsv'), read_tsv('chinese-phrases.tsv')
    args.output_root.mkdir(parents=True, exist_ok=True)
    for course in ['english-essentials', 'chinese-basics']:
        source = json.loads((ROOT / (course + '-source.json')).read_text(encoding='utf-8'))
        patch = build(source, chinese_words, chinese_phrases)
        (args.output_root / (course + '-arabic-patch.json')).write_text(json.dumps(patch, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(json.dumps({'course': course, 'vocabulary': len(patch['vocabulary']), 'exercises': len(patch['exercises']), 'unresolved': len(patch['unresolved']), 'repeated_hints': len(patch['repeated_hints'])}))


if __name__ == '__main__':
    main()
