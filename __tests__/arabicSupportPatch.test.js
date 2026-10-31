const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { planArabicSupport } = require('../services/learning/arabicSupportPatch');
const root = path.join(__dirname, '../docs/agents/reports/school-lesson-author/EXISTING-COURSE-ARABIC-SUPPORT');
const clone = value => JSON.parse(JSON.stringify(value));
const source = course => JSON.parse(fs.readFileSync(path.join(root, course + '-source.json'), 'utf8'));
const patch = course => JSON.parse(fs.readFileSync(path.join(root, course + '-arabic-patch.json'), 'utf8'));

describe('legacy English/Chinese Arabic support guards', () => {
  test.each([['english-essentials', 1711, 604], ['chinese-basics', 713, 150]])('complete %s patch changes only support fields and can safely run twice', (course, exCount, vocabCount) => {
    const s = source(course), p = patch(course);
    const changes = planArabicSupport(p, s.exercises, s.vocabulary);
    expect(changes.exercises).toHaveLength(exCount);
    expect(changes.vocabulary).toHaveLength(vocabCount);
    const eChanges = new Map(changes.exercises.map(e => [e.id, e]));
    const vChanges = new Map(changes.vocabulary.map(v => [v.id, v]));
    const exAfter = s.exercises.map(e => ({ ...clone(e), metadata: eChanges.get(e.id).after }));
    const vocabAfter = s.vocabulary.map(v => ({ ...clone(v), ...vChanges.get(v.id).after }));
    expect(planArabicSupport(p, exAfter, vocabAfter)).toEqual({ exercises: [], vocabulary: [] });
    exAfter.forEach((e, i) => {
      const original = s.exercises[i];
      expect({ ...e, metadata: original.metadata }).toEqual(original);
      const m = original.metadata || {};
      Object.keys(m).filter(k => k !== 'ar').forEach(k => expect(e.metadata[k]).toEqual(m[k]));
    });
  });

  test.each(['question', 'correct_answer', 'options'])('changed live %s aborts the patch', field => {
    const s = source('english-essentials');
    s.exercises[0][field] = field === 'options' ? ['different', 'choices'] : 'a newer live edit';
    expect(() => planArabicSupport(patch('english-essentials'), s.exercises, s.vocabulary)).toThrow('Changed grading or prompt');
  });

  test('another author’s metadata must be rebased, never overwritten', () => {
    const s = source('english-essentials');
    s.exercises[0].metadata = { ...s.exercises[0].metadata, other_author: 'retained work' };
    expect(() => planArabicSupport(patch('english-essentials'), s.exercises, s.vocabulary)).toThrow('Changed metadata');
  });

  test('a newer Arabic vocabulary edit must not be overwritten', () => {
    const s = source('chinese-basics');
    s.vocabulary[0].translation_ar = 'ترجمة أضافها مراجع آخر';
    expect(() => planArabicSupport(patch('chinese-basics'), s.exercises, s.vocabulary)).toThrow('Changed Arabic vocabulary');
  });

  test('partial or duplicate-ID package aborts without scheduling partial work', () => {
    const s = source('chinese-basics'), p = patch('chinese-basics');
    p.exercises.pop();
    expect(() => planArabicSupport(p, s.exercises, s.vocabulary)).toThrow('Coverage/ID mismatch');
    const p2 = patch('chinese-basics');
    p2.vocabulary[1] = p2.vocabulary[0];
    expect(() => planArabicSupport(p2, s.exercises, s.vocabulary)).toThrow('Coverage/ID mismatch');
  });

  test('support validation rejects answer leaks, bad direction runs and stale source snapshots', () => {
    const result = execFileSync(process.env.PYTHON_BIN || 'python3', [path.join(root, 'test_validation.py')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    expect(result).toBe('');
  });

  test('builder is deterministic and never needs database access', () => {
    const temp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'arabic-support-check-'));
    try {
      execFileSync(process.env.PYTHON_BIN || 'python3', [path.join(root, 'build_support.py'), '--output-root', temp], { stdio: 'pipe' });
      for (const c of ['english-essentials', 'chinese-basics']) expect(fs.readFileSync(path.join(temp, c + '-arabic-patch.json'), 'utf8')).toBe(fs.readFileSync(path.join(root, c + '-arabic-patch.json'), 'utf8'));
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  });
});
