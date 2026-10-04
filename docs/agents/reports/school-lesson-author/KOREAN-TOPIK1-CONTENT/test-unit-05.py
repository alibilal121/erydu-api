"""Checks cross-lesson references and renderable exercises, not native certification."""
import hashlib, json, subprocess, sys, unittest
from pathlib import Path
ROOT=Path(__file__).parent
DATA=json.loads((ROOT/'unit-05-content.json').read_text())
UNIT=DATA['units'][0]
VOCAB={v['id']:v for v in UNIT['vocabulary']}
EX=[e for lesson in UNIT['lessons'] for e in lesson['exercises']]

class UnitReview(unittest.TestCase):
    def test_scope_and_release_gate(self):
        self.assertEqual(DATA['course']['is_published'],0)
        self.assertEqual([len(l['exercises']) for l in UNIT['lessons']],[10,10,10,12])
        self.assertEqual(len(VOCAB),24)
        self.assertEqual(len({e['id'] for e in EX}),42)
        self.assertTrue(any('conflicting' in b for b in DATA['release_blockers']))
    def test_no_future_vocabulary_and_real_retrieval(self):
        prior=set(DATA['previous_unit_dependencies'])
        for index,lesson in enumerate(UNIT['lessons'],1):
            reviews=0
            for e in lesson['exercises']:
                ids=e['metadata']['vocab_ids']
                self.assertTrue(ids)
                for vid in ids:
                    self.assertTrue(vid in VOCAB or vid in prior)
                    if vid in VOCAB:self.assertLessEqual(VOCAB[vid]['introduced_in'],min(index,3))
                if e['metadata']['retrieval']:
                    reviews+=1
                    self.assertTrue(all(vid in prior or VOCAB[vid]['introduced_in']<index for vid in ids))
            self.assertGreaterEqual(reviews,2)
        self.assertEqual(UNIT['lessons'][3]['new_vocabulary_ids'],[])
    def test_choices_and_matching_are_unambiguous(self):
        for e in EX:
            if e['type'] in ('multiple-choice','listening','fill-blank'):
                self.assertIn(e['correct_answer'],e['options'])
                self.assertEqual(len(set(e['options'])),len(e['options']))
            if e['type']=='match':
                for options in [e['options'],e['metadata']['ar']['options']]:
                    self.assertEqual(len(options)%2,0)
                    self.assertEqual(len(options[::2]),len(set(options[::2])))
                    self.assertEqual(len(options[1::2]),len(set(options[1::2])))
    def test_japanese_sentence_segments_and_contact_token(self):
        for e in EX:
            if e['type']=='word-order':
                self.assertEqual(' '.join(e['metadata']['word_order_tokens']),e['correct_answer'])
                self.assertCountEqual(e['options'],e['metadata']['word_order_tokens'])
    def test_arabic_support_and_recording_policy(self):
        for lesson in UNIT['lessons']:
            self.assertTrue(lesson['title_ar']);self.assertTrue(lesson['description_ar'])
        self.assertEqual(sum(e['type']=='listening' for e in EX),8)
        for e in EX:
            self.assertIsNone(e['audio_url'])
            self.assertTrue(e['metadata']['ar']['question'])
            self.assertEqual(e['metadata']['lang'],'ko-KR')
            if e['type'] in ('listening','speaking'):self.assertTrue(e['metadata']['audio_pending'])
        self.assertEqual([e['correct_answer'] for e in EX if e['type']=='true-false'],['true','false','true','false'])
    def test_rebuild_preserves_ids_and_bytes(self):
        before=hashlib.sha256((ROOT/'unit-05-content.json').read_bytes()).digest()
        subprocess.run([sys.executable,str(ROOT/'build-unit-05.py')],check=True,capture_output=True)
        self.assertEqual(before,hashlib.sha256((ROOT/'unit-05-content.json').read_bytes()).digest())

class HomeSpecificReview(unittest.TestCase):
    def test_pointing_positions_and_word_spacing(self):
        by_key={v['key']:v for v in VOCAB.values()}
        self.assertEqual(by_key['desk_room']['tokens'][0],'방에')
        self.assertEqual(by_key['study_room']['tokens'][0],'방에서')
        self.assertIn('listener',by_key['that_you']['en'])
        self.assertIn('both',by_key['desk_far']['en'])
        self.assertEqual(by_key['window_this']['tokens'][:2],['이','방에'])
        self.assertEqual(set(DATA['previous_unit_dependencies']),{'kor-t1-v0074','kor-t1-v0075'})
        self.assertEqual({by_key[k]['word'] for k in ['above','below','front','behind']},{'위','아래','앞','뒤'})
    def test_checkpoint_context_and_location_functions(self):
        cloze=[e for e in UNIT['lessons'][3]['exercises'] if e['type']=='fill-blank']
        self.assertEqual([e['correct_answer'] for e in cloze],['방에서','아래에','저'])
        self.assertTrue(all('Meaning:' in e['question'] for e in cloze))
        self.assertIn('far from both',cloze[-1]['question'])

if __name__=='__main__':unittest.main()
