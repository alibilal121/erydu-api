const { isCorrectAnswer } = require('../services/answerGrader');
const { resolveExerciseType, EXERCISE_TYPES } = require('../utils/exerciseTypes');

const ex = (type, correct_answer, metadata = null) => ({ type, correct_answer, metadata });

describe('isCorrectAnswer', () => {
  test('exact match', () => {
    expect(isCorrectAnswer(ex('multiple-choice', 'good morning'), 'good morning')).toBe(true);
    expect(isCorrectAnswer(ex('multiple-choice', '谢谢'), '谢谢')).toBe(true);
  });

  test('a wrong answer is wrong', () => {
    expect(isCorrectAnswer(ex('multiple-choice', 'good morning'), 'good evening')).toBe(false);
    expect(isCorrectAnswer(ex('multiple-choice', 'good morning'), '')).toBe(false);
    expect(isCorrectAnswer(ex('multiple-choice', 'good morning'), null)).toBe(false);
    expect(isCorrectAnswer(ex('multiple-choice', 'good morning'), undefined)).toBe(false);
  });

  test('case, extra spaces and end punctuation are ignored', () => {
    const e = ex('fill-blank', "I'd like a coffee.");
    expect(isCorrectAnswer(e, "i'd like a coffee")).toBe(true);
    expect(isCorrectAnswer(e, "  I'd  like a coffee!  ")).toBe(true);
    expect(isCorrectAnswer(e, 'I would like a coffee')).toBe(false);
  });

  test('curly apostrophes match straight ones', () => {
    expect(isCorrectAnswer(ex('fill-blank', "I'd like"), 'I’d like')).toBe(true);
  });

  test('true/false accepts booleans and any case', () => {
    expect(isCorrectAnswer(ex('true-false', 'true'), true)).toBe(true);
    expect(isCorrectAnswer(ex('true-false', 'false'), 'False')).toBe(true);
    expect(isCorrectAnswer(ex('true-false', 'true'), false)).toBe(false);
  });

  test('word order: the tiles arrive joined without spaces (English, Arabic, Chinese)', () => {
    expect(isCorrectAnswer(ex('word-order', 'I am a student'), 'Iamastudent')).toBe(true);
    expect(isCorrectAnswer(ex('word-order', 'I am a student'), 'I am a student')).toBe(true);
    expect(isCorrectAnswer(ex('word-order', 'I am a student.'), 'i am a student')).toBe(true);
    expect(isCorrectAnswer(ex('word-order', '谢谢你'), '谢谢你')).toBe(true);
    expect(isCorrectAnswer(ex('word-order', 'أنا طالب'), 'أناطالب')).toBe(true);
  });

  test('word order: the wrong order is still wrong', () => {
    expect(isCorrectAnswer(ex('word-order', 'I am a student'), 'amIastudent')).toBe(false);
    expect(isCorrectAnswer(ex('word-order', '谢谢你'), '你谢谢')).toBe(false);
    expect(isCorrectAnswer(ex('word-order', 'I am a student'), '')).toBe(false);
  });

  test('spacing is NOT ignored outside word order (a different answer stays different)', () => {
    expect(isCorrectAnswer(ex('multiple-choice', 'ice cream'), 'icecream')).toBe(false);
  });

  test('metadata.accepted lists extra correct answers (object or JSON text)', () => {
    expect(isCorrectAnswer(ex('fill-blank', 'colour', { accepted: ['color'] }), 'color')).toBe(true);
    expect(isCorrectAnswer(ex('fill-blank', 'colour', '{"accepted":["color"]}'), 'Color')).toBe(true);
    expect(isCorrectAnswer(ex('fill-blank', 'colour', 'not json'), 'color')).toBe(false);
  });

  test('Unicode forms of the same text match', () => {
    const composed = 'nǐ hǎo';           // ǐ ǎ
    const decomposed = 'nǐ hǎo';
    expect(isCorrectAnswer(ex('multiple-choice', composed), decomposed)).toBe(true);
  });
});

describe('resolveExerciseType', () => {
  test('accepts every ENUM value', () => {
    for (const t of EXERCISE_TYPES) expect(resolveExerciseType(t)).toBe(t);
  });
  test('maps the names the apps use', () => {
    expect(resolveExerciseType('matching')).toBe('match');
    expect(resolveExerciseType('speak')).toBe('speaking');
  });
  test('refuses unknown types (clip is not in the ENUM) and non-strings', () => {
    expect(resolveExerciseType('clip')).toBeNull();
    expect(resolveExerciseType('')).toBeNull();
    expect(resolveExerciseType(undefined)).toBeNull();
    expect(resolveExerciseType(5)).toBeNull();
  });
});
